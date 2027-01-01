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
import * as path from 'path'
import * as fs from 'fs'
import * as os from 'os'
import * as child_process from 'child_process'
import { createHash } from 'crypto'
import _locateJavaHome from '@viperproject/locate-java-home'
import { IJavaHomeInfo } from '@viperproject/locate-java-home/js/es5/lib/interfaces'
import * as semver from 'semver'
import { LIB_VERSION } from '../version'
import { deactivate } from '../adapter/extension'
import { Artifact } from '../classes/artifact'
import { DFDLDebugger } from '../classes/dfdlDebugger'
import {
  displayModalError,
  osCheck,
  runScript,
  substituteVSCodeEnvVariables,
  terminalName,
} from '../utils'
import { outputChannel } from '../adapter/activateDaffodilDebug'
import { checkIfDaffodilJarsNeeded } from './daffodilJars'

export const daffodilArtifact = (version: string): Artifact => {
  return new Artifact('daffodil-debugger', version, 'daffodil-debugger')
}

export interface SchemaValidationResult {
  success: boolean
  output: string
}

interface SchemaValidationOptions {
  useCacheIfAvailable?: boolean
  forceRecompile?: boolean
  variables?: Record<string, string>
}

export async function getDataFileFromFolder(dataFolder: string) {
  return vscode.window
    .showOpenDialog({
      canSelectMany: false,
      openLabel: 'Select',
      canSelectFiles: true,
      canSelectFolders: false,
      defaultUri: vscode.Uri.file(dataFolder),
    })
    .then((fileUri) => {
      if (fileUri && fileUri[0]) {
        return fileUri[0].fsPath
      }
    })
}

export async function validateDataPath(
  config: vscode.DebugConfiguration
): Promise<boolean> {
  // TDML execution can supply the data path from the test case.
  if (!config.data) return true

  const dataPath = substituteVSCodeEnvVariables(config.data)
  const unresolved = [...new Set(dataPath.match(/\$\{[^{}]*\}/g) ?? [])]
  if (unresolved.length > 0) {
    vscode.window.showErrorMessage(
      `Could not resolve data path variable(s): ${unresolved.join(', ')}. Check data and its variable syntax.`
    )
    return false
  }

  let dataStats: fs.Stats
  try {
    dataStats = await fs.promises.stat(dataPath)
  } catch (error) {
    outputChannel.appendLine(
      `[ERROR] Could not access data path ${dataPath}: ${error}`
    )
    vscode.window.showErrorMessage(
      `Could not access data file at ${dataPath}. Check data and its variable syntax.`
    )
    return false
  }

  if (dataStats.isDirectory()) {
    const dataFile = await getDataFileFromFolder(dataPath)
    if (!dataFile) return false
    config.data = dataFile
  } else if (!dataStats.isFile()) {
    vscode.window.showErrorMessage(`Data path is not a file: ${dataPath}`)
    return false
  }

  return true
}

export const stopDebugger = async (id: number | undefined = undefined) =>
  child_process.exec(osCheck(`taskkill /F /PID ${id}`, `kill -9 ${id}`))

export const shellArgs = (
  port: number,
  timeout: string,
  daffodilPath: string,
  isAtLeastJdk17: boolean
) => {
  // Workaround: certain reflection (used by JAXB) isn't allowed by default in JDK 17:
  //   https://docs.oracle.com/en/java/javase/17/migrate/migrating-jdk-8-later-jdk-releases.html#GUID-7BB28E4D-99B3-4078-BDC4-FC24180CE82B
  const extraArgs = isAtLeastJdk17
    ? osCheck(
        ['-J"--add-opens=java.base/java.lang=ALL-UNNAMED"'],
        ['-J--add-opens', '-Jjava.base/java.lang=ALL-UNNAMED']
      )
    : []
  return [
    '--listenPort',
    `${port}`,
    '--listenTimeout',
    `${timeout}`,
    '--daffodilPath',
    `"${daffodilPath}"`,
  ].concat(extraArgs)
}

export async function getScalaVersion(
  daffodilVersion: string
): Promise<string> {
  if (semver.satisfies(daffodilVersion, '>=4.0.0')) return '3'
  else if (semver.satisfies(daffodilVersion, '>=3.11.0')) return '2.13'
  else return '2.12'
}

export async function runDebugger(
  rootPath: string,
  daffodilDebugClasspath: Array<string>,
  serverPort: number,
  dfdlDebugger: DFDLDebugger,
  createTerminal: boolean = false
): Promise<vscode.Terminal | undefined> {
  if (
    !dfdlDebugger.timeout.endsWith('s') &&
    !dfdlDebugger.timeout.endsWith('m') &&
    !dfdlDebugger.timeout.endsWith('s')
  ) {
    vscode.window.showErrorMessage(
      `DFDL Debugger Timeout ${dfdlDebugger.timeout} does not end in either s for seconds, m for minutes or h for hours.
      Appending s to end of timeout string.`
    )
    dfdlDebugger.timeout = `${dfdlDebugger.timeout}s`
  }

  // Locates the $JAVA_HOME, or if not defined, the highest version available.
  const javaHome: IJavaHomeInfo | undefined = await getJavaHome()

  const isAtLeastJdk17: boolean = parseFloat(javaHome?.version ?? '0') >= 17
  outputChannel.appendLine(
    `[DEBUG] Choosing java home at ${javaHome?.path}, version ${javaHome?.version}, is at least JDK 17: ${isAtLeastJdk17}`
  )

  let dfdlVersion = dfdlDebugger.daffodilVersion
  let scalaVersion = await getScalaVersion(dfdlDebugger.daffodilVersion)

  if (scalaVersion == '') {
    displayModalError(
      `Daffodil Version ${dfdlDebugger.daffodilVersion} does not satisfy any version requirements`
    )
    return undefined
  }

  outputChannel.appendLine(
    `[INFO] Using Scala ${scalaVersion} + Daffodil ${dfdlVersion} debugger`
  )

  /**
   * The Scala 3 with Daffodil >= 4.0.0 debugger can only be ran on JDK 17 or greater. So if the java version
   * being used is less than 17, fallback to the Scala 2.13 and Daffodil 3.11.0 debugger and notify the user.
   */
  if (semver.satisfies(dfdlVersion, '>=4.0.0') && !isAtLeastJdk17) {
    displayModalError(`Daffodil Versions 4.0.0+ requires JDK >= 17`)
    return undefined
  }

  // Download the daffodil CLI jars if needed
  const daffodilPath = await checkIfDaffodilJarsNeeded(dfdlVersion)

  /**
   * If 'error' returned from checkIfDaffodilJarsNeeded then there was an error hit somewhere inside of that
   * function, most likely downloading/extracting the JARS. Whenever any error is hit from that function, the
   * extension shouldn't run the debugger.
   */
  if (daffodilPath === 'error') {
    return undefined
  }

  const artifact = daffodilArtifact(dfdlVersion)
  const scriptPath = path.join(
    rootPath,
    `daffodil-debugger-${scalaVersion}-${LIB_VERSION}`
  )

  // The backend's launch script honors $JAVA_HOME, but if not set it assumes java is available on the path.
  const env = javaHome
    ? {
        DAFFODIL_DEBUG_CLASSPATH: daffodilDebugClasspath.join(
          osCheck(';', ':')
        ),
        DAFFODIL_DEBUG_LOG_LEVEL: dfdlDebugger.logging.level,
        DAFFODIL_DEBUG_LOG_FILE: dfdlDebugger.logging.file,
        JAVA_HOME: javaHome?.path,
      }
    : {
        DAFFODIL_DEBUG_CLASSPATH: daffodilDebugClasspath.join(
          osCheck(';', ':')
        ),
        DAFFODIL_DEBUG_LOG_LEVEL: dfdlDebugger.logging.level,
        DAFFODIL_DEBUG_LOG_FILE: dfdlDebugger.logging.file,
      }

  return await runScript(
    scriptPath,
    artifact.scriptName,
    createTerminal,
    shellArgs(serverPort, dfdlDebugger.timeout, daffodilPath, isAtLeastJdk17),
    env,
    'daffodil'
  )
}

export const getJavaHome = async (): Promise<IJavaHomeInfo | undefined> =>
  await new Promise((resolve, reject) => {
    _locateJavaHome({ version: '>=1.8' }, (error, javaHomes) => {
      outputChannel.appendLine(
        `[DEBUG] Detected java homes: ${JSON.stringify(javaHomes)}`
      )
      javaHomes
        ? resolve(
            process.env.JAVA_HOME
              ? javaHomes.find(
                  (home, idx, obj) => home.path == process.env.JAVA_HOME
                )
              : latestJdk(javaHomes)
          )
        : undefined
    })
  })

const getDaffodilCliPath = (daffodilPath: string): string =>
  path.join(daffodilPath, 'bin', osCheck('daffodil.bat', 'daffodil'))

const quoteArg = (value: string): string => {
  if (os.platform().toLowerCase().startsWith('win')) {
    return `"${value.replace(/"/g, '\\"')}"`
  }
  // Prevent POSIX shell expansion when building a command string for /bin/sh -c
  return `'${value.replace(/'/g, "'\\''")}'`
}

export const runDaffodilCommand = async (
  cliPath: string,
  args: string[],
  env?: NodeJS.ProcessEnv
): Promise<{ code: number; output: string }> => {
  const command = [
    ...(process.platform === 'win32' ? [] : ['bash']),
    ...[cliPath, ...args].map(quoteArg),
  ].join(' ')
  return await new Promise((resolve) => {
    child_process.exec(
      command,
      {
        env,
        windowsHide: true,
        maxBuffer: 10 * 1024 * 1024,
      },
      (error, stdout, stderr) => {
        const output = [stdout, stderr].filter(Boolean).join('\n').trim()
        const code =
          typeof (error as any)?.code === 'number'
            ? (error as any).code
            : error
              ? 1
              : 0
        resolve({ code, output })
      }
    )
  })
}

const parserCachePath = (
  schemaPath: string,
  rootName: string | null,
  rootNamespace: string | null,
  tunables: Record<string, string>,
  variables: Record<string, string>
): string => {
  const digest = createHash('sha256')
  const normalizedSchemaPath = path.normalize(path.resolve(schemaPath))
  const schemaStats = fs.statSync(normalizedSchemaPath)

  const update = (value: string) => {
    digest.update(value, 'utf8')
  }

  update(normalizedSchemaPath)
  update(Math.trunc(schemaStats.mtimeMs).toString())
  update(schemaStats.size.toString())
  update(rootName ?? '')
  update(rootNamespace ?? '')

  Object.entries(tunables)
    .sort(([a], [b]) => {
      if (a < b) return -1
      if (a > b) return 1
      return 0
    })
    .forEach(([key, value]) => {
      update(key)
      update(value)
    })

  Object.entries(variables)
    .sort(([a], [b]) => {
      if (a < b) return -1
      if (a > b) return 1
      return 0
    })
    .forEach(([key, value]) => {
      update(key)
      update(value)
    })

  update(LIB_VERSION)

  const cacheFileName = `${digest.digest('hex')}.bin`
  return path.join(
    path.join(os.tmpdir(), 'daffodil-vscode', 'saved-parsers'),
    cacheFileName
  )
}

export async function validateSchemaWithDaffodilCLI(
  schemaPath: string,
  dfdlDebugger: DFDLDebugger,
  rootName: string | null,
  rootNamespace: string | null,
  tunables: Record<string, string> = {},
  options: SchemaValidationOptions = {}
): Promise<SchemaValidationResult> {
  const { useCacheIfAvailable = true, forceRecompile = false } = options
  const variables = options.variables ?? {}
  const javaHome: IJavaHomeInfo | undefined = await getJavaHome()
  const isAtLeastJdk17: boolean = parseFloat(javaHome?.version ?? '0') >= 17
  const dfdlVersion = dfdlDebugger.daffodilVersion

  if (semver.satisfies(dfdlVersion, '>=4.0.0') && !isAtLeastJdk17) {
    return {
      success: false,
      output: `Daffodil Versions 4.0.0+ requires JDK >= 17`,
    }
  }

  const daffodilPath = await checkIfDaffodilJarsNeeded(dfdlVersion)
  if (daffodilPath === 'error') {
    return {
      success: false,
      output: 'Unable to resolve Daffodil CLI distribution for validation.',
    }
  }

  const cliPath = getDaffodilCliPath(daffodilPath)
  if (!fs.existsSync(cliPath)) {
    return {
      success: false,
      output: `Daffodil CLI executable not found at ${cliPath}`,
    }
  }

  const parserOutPath = parserCachePath(
    schemaPath,
    rootName,
    rootNamespace,
    tunables,
    variables
  )

  if (useCacheIfAvailable && !forceRecompile && fs.existsSync(parserOutPath)) {
    return {
      success: true,
      output: `Schema is already compiled. Using cached parser at ${parserOutPath}`,
    }
  }

  const rootArg =
    rootName && rootNamespace
      ? `{${rootNamespace}}${rootName}`
      : rootName || undefined

  const args: string[] = ['save-parser', '-s', schemaPath]
  if (rootArg) {
    args.push('-r', rootArg)
  }

  Object.entries(tunables).forEach(([key, value]) => {
    args.push(`-T${key}=${value}`)
  })

  fs.mkdirSync(path.dirname(parserOutPath), { recursive: true })
  args.push(parserOutPath)

  const env = javaHome
    ? { ...process.env, JAVA_HOME: javaHome.path }
    : process.env

  const result = await runDaffodilCommand(cliPath, args, env)

  if (result.code !== 0) {
    if (fs.existsSync(parserOutPath)) {
      fs.rmSync(parserOutPath, { force: true })
    }
    return {
      success: false,
      output:
        result.output ||
        `Daffodil CLI schema compilation failed with exit code ${result.code}.`,
    }
  }

  return {
    success: true,
    output:
      result.output ||
      `Schema compilation succeeded and cached parser was written to ${parserOutPath}`,
  }
}

function latestJdk(jdkHomes: IJavaHomeInfo[]): IJavaHomeInfo | undefined {
  if (jdkHomes.length > 0) {
    return jdkHomes.sort((a, b) => {
      const byVersion = -semver.compare(a.version, b.version)
      if (byVersion === 0) return b.security - a.security
      else return byVersion
    })[0]
  } else {
    return undefined
  }
}

// Function for stopping debugging
export async function stopDebugging() {
  vscode.debug.stopDebugging().then(async () => {
    deactivate()
    for (const terminal of vscode.window.terminals) {
      const pid = await terminal.processId

      // Only kill known debug terminals created by the extension itself
      if (terminal.name.toLowerCase().includes(terminalName)) {
        terminal.dispose()

        // Wait briefly to allow dispose to take effect
        await new Promise((res) => setTimeout(res, 200))

        // If terminal still exists, fallback to stopDebugger
        // "stopDebugger" uses taskkill or kill which results in an exit code of 1
        const stillExists = vscode.window.terminals.some((t) => t === terminal)
        if (stillExists && pid) {
          await stopDebugger(pid)
        }
      }
    }
  })
}
