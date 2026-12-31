/*
 * Licensed to the Apache Software Foundation (ASF) under one or more
 * contributor license agreements.  See the NOTICE file distributed with
 * this work for additional information regarding copyright ownership.
 * The ASF licenses this file to You under the Apache License, Version 2.0
 * (the "License"); you may not use this file except in compliance with
 * the License.  You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import * as vscode from 'vscode'
import * as fs from 'fs'
import * as os from 'os'
import * as path from 'path'
import {
  getConfig,
  setCurrentConfig,
  substituteVSCodeEnvVariables,
  terminalName,
} from '../utils'
import {
  runDebugger,
  stopDebugger,
  stopDebugging,
  validateDataPath,
  validateSchemaWithDaffodilCLI,
} from './utils'
import {
  getDefaultTDMLTestCaseName,
  getTDMLMetadata,
  getTestCaseDisplayData,
  getTmpTDMLFilePath,
  readTDMLFileContents,
  resolveTDMLReference,
} from '../tdmlEditor/utilities/tdmlXmlUtils'
import { outputChannel } from '../adapter/activateDaffodilDebug'

function normalizeWindowsOsType(value: string, version?: string): string {
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[_\s]+/g, '')

  if (/^windows(10|11)$/.test(normalized)) return normalized
  if (normalized === 'windowsnt') {
    if (version) {
      const releaseMatch = version.match(/^(\d+)\.(\d+)\.(\d+)/)
      if (releaseMatch) {
        const build = Number(releaseMatch[3])
        return build >= 22000 ? 'windows11' : 'windows10'
      }
    }
    return 'windows'
  }

  if (normalized.startsWith('windows')) {
    const versionMatch = normalized.match(/windows(\d+)/)
    if (versionMatch) return `windows${versionMatch[1]}`
    return 'windows'
  }

  return normalized
}

function normalizeTDMLRuntimeValue(
  key: string,
  value: string,
  version?: string
): string {
  const normalized = value.trim()

  switch (key) {
    case 'osType':
      return normalizeWindowsOsType(normalized, version)
    case 'osVersion': {
      const match = normalized.match(/^(\d+)\.(\d+)(?:\.(\d+))?/)
      return match ? `${match[1]}.${match[2]}` : normalized.toLowerCase()
    }
    default:
      return normalized.toLowerCase()
  }
}

function logTDMLRuntimeMetadataWarning(message: string) {
  const warningText = `[WARN] ${message}`

  console.warn(warningText)
  outputChannel.appendLine(warningText)
  outputChannel.show(true)

  const terminal =
    vscode.window.terminals.find((t) =>
      t.name.toLowerCase().includes(terminalName.toLowerCase())
    ) ??
    vscode.window.createTerminal({
      name: terminalName,
      hideFromUser: false,
      shellPath: process.platform === 'win32' ? 'cmd.exe' : undefined,
    })

  terminal.show(true)
  terminal.sendText(`echo ${warningText.replace(/"/g, '\\"')}`, true)
  vscode.window.showWarningMessage(message)
}

function compareTDMLRuntimeMetadata(
  metadata: Record<string, string | undefined>,
  testCaseName?: string
) {
  const actualMetadata = {
    osType: os.type(),
    osVersion: os.release(),
    vscodeVersion: vscode.version,
    extensionVersion:
      vscode.extensions.getExtension('asf.apache-daffodil-vscode')?.packageJSON
        ?.version ?? '',
  }

  const mismatches: string[] = []

  for (const [key, actualValue] of Object.entries(actualMetadata)) {
    const tdmlValue = metadata[key]?.trim()
    if (!tdmlValue || !actualValue) continue

    const tdmlNormalized = normalizeTDMLRuntimeValue(
      key,
      tdmlValue,
      metadata.osVersion?.trim()
    )
    const localNormalized = normalizeTDMLRuntimeValue(
      key,
      actualValue,
      actualMetadata.osVersion
    )

    if (tdmlNormalized !== localNormalized) {
      mismatches.push(`${key}: TDML=${tdmlValue} | local=${actualValue}`)
    }
  }

  if (mismatches.length > 0) {
    const name = testCaseName ? ` for test case '${testCaseName}'` : ''
    const message = `TDML metadata differs from the current environment${name}: ${mismatches.join('; ')}. The debugger will continue using the local environment.`
    logTDMLRuntimeMetadataWarning(message)
  }
}

async function getTDMLConfig(
  config: vscode.DebugConfiguration
): Promise<boolean> {
  // If not supported TDML action entered, delete tdml config so no errors are thrown
  if (!['execute', 'generate', 'none'].includes(config?.tdmlConfig?.action)) {
    delete config.tdmlConfig
  }

  // If we are doing a TDML execute, these fields will be replaced,
  //   so we don't need to prompt for them now.
  if (config?.tdmlConfig?.action === 'execute') {
    // Erase the value of `data` and 'schema.path' so that we aren't prompted for it later
    config.data = ''
    config.schema.path = ''

    if (
      config.tdmlConfig.path === '${command:AskForValidatedTDMLPath}' ||
      !config.tdmlConfig.path
    ) {
      config.tdmlConfig.path = await vscode.commands.executeCommand(
        'extension.dfdl-debug.getValidatedTDMLPath'
      )
    }

    if (!config.tdmlConfig.path) {
      return false
    }

    config.tdmlConfig.name =
      config.tdmlConfig.name ||
      (await vscode.commands.executeCommand(
        'extension.dfdl-debug.getTDMLName',
        config.tdmlConfig.path
      ))

    if (!config.tdmlConfig.name) return false

    await readTDMLFileContents(config.tdmlConfig.path).then(
      async (xmlBuffer) => {
        const metadata = await getTDMLMetadata(
          xmlBuffer,
          config.tdmlConfig.name
        )
        const tdmlDaffodilVersion = metadata.daffodilVersion?.trim()

        if (tdmlDaffodilVersion) {
          config.dfdlDebugger = {
            ...config.dfdlDebugger,
            daffodilVersion: tdmlDaffodilVersion,
          }
          config.metadata = {
            ...(config.metadata ?? {}),
            daffodilVersion: tdmlDaffodilVersion,
          }
        }

        compareTDMLRuntimeMetadata(metadata, config.tdmlConfig?.name)

        await getTestCaseDisplayData(xmlBuffer).then((testSuiteData) => {
          testSuiteData.testCases.forEach((testCase) => {
            if (testCase.testCaseName === config.tdmlConfig.name) {
              // Behave the same as the backend - if there are multiple data documents, ignore any past the first
              if (testCase.dataDocuments[0]) {
                config.data = resolveTDMLReference(
                  config.tdmlConfig.path,
                  testCase.dataDocuments[0]
                )
              }

              if (testCase.testCaseModel) {
                config.schema.path = resolveTDMLReference(
                  config.tdmlConfig.path,
                  testCase.testCaseModel
                )
              }
            }
          })
        })
      }
    )
  }

  if (config?.tdmlConfig?.action === 'generate') {
    config.tdmlConfig.name =
      config.tdmlConfig.name || getDefaultTDMLTestCaseName()
    config.tdmlConfig.path = getTmpTDMLFilePath()

    outputChannel.appendLine(
      `TDML File generated at: ${config.tdmlConfig.path}`
    )
    outputChannel.show()
  }

  if (config?.tdmlConfig?.action !== 'execute' && config.data === '') {
    return false
  }

  return true
}

async function getDaffodilDebugClasspath(
  config: vscode.DebugConfiguration,
  workspaceFolder: string
): Promise<Array<string>> {
  let daffodilDebugClasspath: Array<string> = []

  //check if each classpath still exists
  if (config.daffodilDebugClasspath) {
    config.daffodilDebugClasspath.forEach((entry: string) => {
      if (entry !== '') {
        let fullpathEntry = entry.replaceAll(
          '${workspaceFolder}',
          workspaceFolder
        )

        if (!fs.existsSync(fullpathEntry)) {
          throw new Error(`File or directory: ${fullpathEntry} doesn't exist`)
        } else {
          daffodilDebugClasspath.push(fullpathEntry)
        }
      }
    })
  }

  return daffodilDebugClasspath
}

// Make sure the infoset output directory exists and the file is writable.
// Returns false (after showing an error) if it is not.
function ensureInfosetOutputWritable(
  config: vscode.DebugConfiguration,
  workspaceFolder: string
): boolean {
  if (config.infosetOutput?.type !== 'file') return true

  const infosetPath: string = config.infosetOutput.path.includes(
    '${workspaceFolder}'
  )
    ? config.infosetOutput.path.replace('${workspaceFolder}', workspaceFolder)
    : config.infosetOutput.path

  try {
    const dir = path.dirname(infosetPath)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })

    // Opening in append mode creates the file if needed without erasing existing content
    fs.closeSync(fs.openSync(infosetPath, 'a'))
    return true
  } catch (e: any) {
    const reason =
      e?.code === 'EPERM' || e?.code === 'EACCES'
        ? 'permission denied'
        : (e?.message ?? String(e))
    const msg = `Unable to write infoset output file '${infosetPath}': ${reason}. Choose a different 'infosetOutput.path' in your launch configuration.`
    outputChannel.appendLine(`[ERROR] ${msg}`)
    vscode.window.showErrorMessage(msg)
    return false
  }
}

// Function for getting the daffodil-debugger
export async function getDebugger(
  context: vscode.ExtensionContext,
  config: vscode.DebugConfiguration
) {
  config = getConfig(config) // make sure all config attributes are set
  setCurrentConfig(config) // Do this here to make sure we have the config if there isn't a workspace (eg. during tests)

  if (vscode.workspace.workspaceFolders !== undefined) {
    await stopDebugger()

    if (!(await getTDMLConfig(config))) {
      return await stopDebugging().then((_) => undefined)
    }

    // Get schema file before debugger starts to avoid timeout
    if (config.schema.path.includes('${command:AskForSchemaName}')) {
      const schemaPath = await vscode.commands.executeCommand(
        'extension.dfdl-debug.getSchemaName'
      )

      // Stop execution if schemaPath is null, undefined, or empty string
      if (!schemaPath) {
        return await stopDebugging().then((_) => undefined)
      }

      config.schema.path = schemaPath
    }

    // Get data file before debugger starts to avoid timeout
    if (config.data.includes('${command:AskForDataName}')) {
      const dataPath = await vscode.commands.executeCommand(
        'extension.dfdl-debug.getDataName'
      )

      // Stop execution if dataPath is null, undefined, or empty string
      if (!dataPath) {
        return await stopDebugging().then((_) => undefined)
      }

      config.data = dataPath
    }

    if (!(await validateDataPath(config))) {
      return await stopDebugging().then((_) => undefined)
    }

    let workspaceFolder = vscode.workspace.workspaceFolders[0].uri.fsPath

    if (!ensureInfosetOutputWritable(config, workspaceFolder)) {
      return await stopDebugging().then((_) => undefined)
    }

    // Get daffodilDebugger class paths to be added to the debugger
    const daffodilDebugClasspath = await getDaffodilDebugClasspath(
      config,
      workspaceFolder
    )

    setCurrentConfig(config)

    if (config.validateSchemaBeforeDebug) {
      // VS Code only substitutes variables such as ${workspaceFolder} after the
      // debug configuration is resolved, so do it here for the schema path
      const schemaPath = substituteVSCodeEnvVariables(config.schema.path)
      const unresolved = [...new Set(schemaPath.match(/\$\{[^{}]*\}/g) ?? [])]
      if (unresolved.length > 0) {
        vscode.window.showErrorMessage(
          `Could not resolve schema path variable(s): ${unresolved.join(', ')}. Check the variable names in schema.path.`
        )
        return await stopDebugging().then((_) => undefined)
      }

      outputChannel.appendLine(
        `[INFO] Running pre-debug schema compilation for ${schemaPath}`
      )

      const validationResult = await validateSchemaWithDaffodilCLI(
        schemaPath,
        config.dfdlDebugger,
        config.schema.rootName,
        config.schema.rootNamespace,
        config.tunables ?? {},
        {
          useCacheIfAvailable: true,
          variables: config.variables ?? {},
        }
      ).catch((error: NodeJS.ErrnoException) => {
        outputChannel.appendLine(
          `[ERROR] Schema validation failed: ${error.message}`
        )
        if (
          (error.code === 'ENOENT' || error.code === 'ENOTDIR') &&
          error.path === path.resolve(schemaPath)
        ) {
          vscode.window.showErrorMessage(
            `Could not find schema file at ${schemaPath}. Check schema.path and its variable syntax.`
          )
        } else {
          outputChannel.show()
          vscode.window.showErrorMessage(
            'Schema validation failed. See Daffodil output for details.'
          )
        }
        return undefined
      })

      if (!validationResult) {
        return await stopDebugging().then((_) => undefined)
      }

      if (!validationResult.success) {
        outputChannel.appendLine(
          `[ERROR] Schema compilation failed:\n${validationResult.output}`
        )
        outputChannel.show()
        vscode.window.showErrorMessage(
          'Schema compilation failed. Fix the schema and try again.'
        )
        return await stopDebugging().then((_) => undefined)
      }

      outputChannel.appendLine(`[INFO] ${validationResult.output}`)
    }

    if (!config.useExistingServer) {
      let newDebugger = await runDebugger(
        context.asAbsolutePath('./dist/debuggers'),
        daffodilDebugClasspath,
        config.debugServer,
        config.dfdlDebugger
      )

      // This ensures the extension doesn't try to connect to the debugger if the debugger
      // wasn't created
      if (!newDebugger) {
        return await stopDebugging().then((_) => undefined)
      }
    }
  }
  return config
}
