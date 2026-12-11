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

// Retrieve vscode api - Doing this multiple times causes issues with the scripts
const vscode = acquireVsCodeApi()
const SUPPORTED_DAFFODIL_VERSIONS = [
  '3.9.0',
  '3.10.0',
  '3.11.0',
  '4.0.0',
  '4.1.0',
  '4.2.0',
  '4.3.1',
]
const DEFAULT_DAFFODIL_VERSION = '4.3.1'

// Function to get config index
function getConfigIndex() {
  var configSelectionBox = document.getElementById('configSelected')
  var configSelectedValue =
    configSelectionBox.options[configSelectionBox.selectedIndex].value

  if (configSelectedValue === 'New Config') {
    document.getElementById('nameLabel').style =
      'margin-top: 10px; visibility: visible;'
    document.getElementById('copyLaunchConfigButton').style =
      'visibility: hidden;'
  } else {
    document.getElementById('nameLabel').style = 'visibility: hidden;'
    document.getElementById('copyLaunchConfigButton').style =
      'visibility: visible;'
  }

  return configSelectedValue === 'New Config'
    ? -1
    : configSelectionBox.selectedIndex
}

function getConfigValues() {
  const tunables = getTunablesFromTable()
  const variables = getVariablesFromTable()
  var configSelectionBox = document.getElementById('configSelected')
  var configSelectedValue =
    configSelectionBox.options[configSelectionBox.selectedIndex].value
  const name =
    configSelectedValue === 'New Config'
      ? document.getElementById('name').value
      : configSelectedValue
  const data = document.getElementById('data').value
  const debugServer = parseInt(document.getElementById('debugServer').value)
  const infosetFormat = document.getElementById('infosetFormat').value
  const infosetOutputFilePath = document.getElementById(
    'infosetOutputFilePath'
  ).value
  const infosetOutputType = document.getElementById('infosetOutputType').value
  const tdmlAction = document.getElementById('tdmlAction').value
  const tdmlName = document.getElementById('tdmlName').value
  const tdmlPath = document.getElementById('tdmlPath').value
  const openDataEditor = document.getElementById('openDataEditor').checked
  const openInfosetDiffView = document.getElementById(
    'openInfosetDiffView'
  ).checked
  const openInfosetView = document.getElementById('openInfosetView').checked
  const schema = document.getElementById('schema').value
  const stopOnEntry = document.getElementById('stopOnEntry').checked
  const trace = document.getElementById('trace').checked
  const useExistingServer = document.getElementById('useExistingServer').checked
  const validateSchemaBeforeDebug = document.getElementById(
    'validateSchemaBeforeDebug'
  ).checked
  const dataEditorPort = parseInt(
    document.getElementById('dataEditorPort').value
  )
  const dataEditorLogFile = document.getElementById('dataEditorLogFile').value
  const dataEditorLogLevel = document.getElementById('dataEditorLogLevel').value
  const dfdlDaffodilVersion = document.getElementById(
    'dfdlDaffodilVersion'
  ).value
  const dfdlDebuggerTimeout = document.getElementById(
    'dfdlDebuggerTimeout'
  ).value
  const dfdlDebuggerLogFile = document.getElementById(
    'dfdlDebuggerLogFile'
  ).value
  const dfdlDebuggerLogLevel = document.getElementById(
    'dfdlDebuggerLogLevel'
  ).value
  const rootName =
    document.getElementById('rootName').value.trim() === ''
      ? null
      : document.getElementById('rootName').value

  const rootNamespace =
    document.getElementById('rootNamespace').value.trim() === ''
      ? null
      : document.getElementById('rootNamespace').value

  const daffodilDebugClasspath = getDaffodilDebugClasspathArray()
  return {
    name,
    data,
    debugServer,
    infosetFormat,
    infosetOutputFilePath,
    infosetOutputType,
    tdmlAction,
    tdmlName,
    tdmlPath,
    openDataEditor,
    openInfosetDiffView,
    openInfosetView,
    schema,
    stopOnEntry,
    trace,
    useExistingServer,
    validateSchemaBeforeDebug,
    dataEditorPort,
    dataEditorLogFile,
    dataEditorLogLevel,
    dfdlDaffodilVersion,
    dfdlDebuggerTimeout,
    dfdlDebuggerLogFile,
    dfdlDebuggerLogLevel,
    daffodilDebugClasspath,
    rootName,
    rootNamespace,
    tunables,
    variables,
  }
}

// Function get daffodil debug classpath
function getDaffodilDebugClasspathArray() {
  let childNodes = document.getElementById(
    'daffodilDebugClasspathTable'
  ).childNodes

  return Array.from(childNodes)
    .map(
      (childNode) =>
        childNode.textContent
          .replace(/\B\s+|\s+\B/g, '') // remove any un-needed whitespace. will not remove spaces between characters
          .replace('-', '') // remove initial - in front of every item
    )
    .filter((cp) => cp != '')
}

// Function to call extension to open file picker
function filePicker(id, description) {
  let extraData = {}
  if (id === 'daffodilDebugClasspath') {
    extraData['daffodilDebugClasspath'] = getDaffodilDebugClasspathArray()
  }

  vscode.postMessage({
    command: 'openFilePicker',
    id: id,
    description: description,
    configIndex: getConfigIndex(),
    selectFiles: description.includes('file(s)') ? true : false,
    selectFolders: description.includes('folder(s)') ? true : false,
    extraData: extraData,
  })
}

// Function to remove child node from list
async function removeDebugClasspathItem(child) {
  document.getElementById('daffodilDebugClasspathTable').removeChild(child)
}

// Function to update classpath list
async function updateDaffodilDebugClasspathList(data, delimeter) {
  let list = document.getElementById('daffodilDebugClasspathTable')
  let itemArray = delimeter !== undefined ? data.split(delimeter) : data

  for (var i = 0; i < itemArray.length; i++) {
    let item = itemArray[i]
    let li = document.createElement('li')
    li.id = `debug-classpath-li-${item}`
    li.style = 'margin-left: -5px;'
    li.innerHTML = `
      <p id="debug-classpath-li-${itemArray[i]}" class="debug-classpath-item">
        <button id="remove-debug-classpath-li-${itemArray[i]}" class="minus-button" type="button">-</button>
        ${itemArray[i]}
      </p>`

    li.onclick = () => {
      list.removeChild(li)
    }

    if (!list.contains(li)) list.appendChild(li)
  }
}

// Function to remove all items from daffodil debug classpath list/table
async function clearDaffodilDebugClasspathList() {
  let list = document.getElementById('daffodilDebugClasspathTable')

  while (list.hasChildNodes()) {
    list.removeChild(list.firstChild)
  }
}

// Function to update select infoset output type
function updateInfosetOutputType() {
  var infosetSelectionBox = document.getElementById('infosetOutputType')
  var infosetSelectedValue =
    infosetSelectionBox.options[infosetSelectionBox.selectedIndex].value

  if (infosetSelectedValue === 'file') {
    document.getElementById('infosetOutputFilePathLabel').style =
      'margin-top: 10px; visibility: visible;'
  } else {
    document.getElementById('infosetOutputFilePathLabel').style =
      'visibility: hidden;'
  }
}

// Function to update select TDML action
// tdml items need 0 height and width when hidden so there is no large empty space
function updateTDMLAction() {
  var tdmlSelectionBox = document.getElementById('tdmlAction')

  var tdmlSelectedValue =
    tdmlSelectionBox.value == ''
      ? 'none'
      : tdmlSelectionBox.options[tdmlSelectionBox.selectedIndex].value

  if (tdmlSelectedValue !== 'none') {
    document.getElementById('tdmlNameLabel').style =
      'margin-top: 10px; visibility: visible;'
    document.getElementById('tdmlName').style =
      'margin-top: 10px; visibility: visible;'
  } else {
    document.getElementById('tdmlNameLabel').style =
      'width: 0px; height: 0px; visibility: hidden;'
    document.getElementById('tdmlName').style =
      'width: 0px; height: 0px; visibility: hidden;'
  }

  if (tdmlSelectedValue === 'execute') {
    document.getElementById('tdmlPathLabel').style =
      'margin-top: 10px; visibility: visible;'
    document.getElementById('tdmlPath').style =
      'margin-top: 10px; visibility: visible;'

    // Catch case when we switch from another TDML action to execute and it shows undefined b/c path is not in tdmlConfig object
    if (document.getElementById('tdmlPath').value === 'undefined') {
      document.getElementById('tdmlPath').value = ''
    }
  } else {
    document.getElementById('tdmlPathLabel').style =
      'width: 0px; height: 0px; visibility: hidden;'
    document.getElementById('tdmlPath').style =
      'width: 0px; height: 0px; visibility: hidden;'
  }
}

// Function to update config selected, also display name input box if 'New Config' selected
function updateSelectedConfig() {
  vscode.postMessage({
    command: 'updateConfigValue',
    configIndex: getConfigIndex(),
  })
}

// Function for checking/unchecking a checkbox element
function check(elementId) {
  const element = document.getElementById(elementId)
  element.checked = element.checked ? false : true
}

// Function for saving the settings to a launch.json
function save() {
  var configSelectionBox = document.getElementById('configSelected')
  var configSelectedValue =
    configSelectionBox.options[configSelectionBox.selectedIndex].value
  var updateOrCreate =
    configSelectedValue === 'New Config' ? 'create' : 'update'

  const configValues = getConfigValues()
  const tunables = getTunablesFromTable()
  const variables = getVariablesFromTable()

  var obj = {
    version: '0.2.0',
    configurations: [
      {
        request: 'launch',
        type: 'dfdl',
        name: configValues.name,
        schema: {
          path: configValues.schema,
          rootName: configValues.rootName,
          rootNamespace: configValues.rootNamespace,
        },
        data: configValues.data,
        debugServer: configValues.debugServer,
        infosetFormat: configValues.infosetFormat,
        infosetOutput: {
          type: configValues.infosetOutputType,
          path: configValues.infosetOutputFilePath,
        },
        tunables: tunables,
        variables: variables,
        tdmlConfig: {
          action: configValues.tdmlAction,
          // Additional fields are added below
        },
        trace: configValues.trace,
        stopOnEntry: configValues.stopOnEntry,
        useExistingServer: configValues.useExistingServer,
        validateSchemaBeforeDebug: configValues.validateSchemaBeforeDebug,
        openDataEditor: configValues.openDataEditor,
        openInfosetView: configValues.openInfosetView,
        openInfosetDiffView: configValues.openInfosetDiffView,
        daffodilDebugClasspath: configValues.daffodilDebugClasspath,
        dataEditor: {
          port: configValues.dataEditorPort,
          logging: {
            file: configValues.dataEditorLogFile,
            level: configValues.dataEditorLogLevel,
          },
        },
        dfdlDebugger: {
          daffodilVersion: configValues.dfdlDaffodilVersion,
          timeout: configValues.dfdlDebuggerTimeout,
          logging: {
            file: configValues.dfdlDebuggerLogFile,
            level: configValues.dfdlDebuggerLogLevel,
          },
        },
      },
    ],
  }

  // Add relevant TDML properties based on action specified
  switch (configValues.tdmlAction) {
    case 'none':
      break
    case 'execute':
      obj.configurations[0].tdmlConfig.path = configValues.tdmlPath
    case 'generate':
      obj.configurations[0].tdmlConfig.name = configValues.tdmlName
      break
    default:
      throw new Error(
        'Unable to save configuration item in launch.json. tdmlAction save actions not defined!'
      )
  }

  // Blocks save if tunable isnt valid. This means we have to always make sure the tunable list is valid.
  // should we just warn the user that it will case errors and let them submit
  validateTunablesTable()

  const hasErrors = [
    ...document.querySelectorAll('#tunablesTableBody .tunable-error'),
  ].some((el) => el.textContent.trim())

  if (hasErrors) {
    console.warn('Cannot save: invalid tunables present')
    return
  }

  vscode.postMessage({
    command: 'saveConfig',
    data: JSON.stringify(obj, null, 4),
    updateOrCreate: updateOrCreate,
  })
}
// Function for adding row to tunables table
function addTunableRow() {
  const tableBody = document.getElementById('tunablesTableBody')

  const row = document.createElement('tr')

  row.innerHTML = `
  <td style="position: relative; vertical-align: top;">
    <input class="file-input" />
    <div class="tunable-error" 
         style="color:red;font-size:12px;position:absolute;top:100%;left:0;">
    </div>
  </td>
  <td style="vertical-align: top;">
    <input class="file-input" />
  </td>
  <td style="vertical-align: top;">
    <button onclick="removeTunableRow(this)">X</button>
  </td>
  `

  tableBody.appendChild(row)
}
function getTunablesFromTable() {
  const rows = document.querySelectorAll('#tunablesTableBody tr')
  const tunables = {}

  rows.forEach((row) => {
    const key = row.children[0].querySelector('input')?.value?.trim()
    const value = row.children[1].querySelector('input')?.value

    if (!key) return

    tunables[key] = value
  })

  return tunables
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function removeTunableRow(btn) {
  const row = btn.closest('tr')
  row.remove()
  validateTunablesTable()
}

// function to pull tunables from config and render them in the tunables table, if there are any
function renderTunables(tunables = {}) {
  const tableBody = document.getElementById('tunablesTableBody')
  tableBody.innerHTML = ''

  Object.entries(tunables).forEach(([key, value]) => {
    const row = document.createElement('tr')

    row.innerHTML = row.innerHTML = `
    <td>
      <input class="file-input" value="${escapeHtml(key)}" />
      <div class="tunable-error" style="color:red;font-size:12px;"></div>
    </td>
  
    <td>
      <input class="file-input" value="${escapeHtml(value)}" />
    </td>
  
    <td>
      <button onclick="this.closest('tr').remove(); validateTunablesTable();">X</button>
    </td>
  `

    tableBody.appendChild(row)
  })
}

// Function for adding row to variables table
function addVariableRow() {
  const tableBody = document.getElementById('variablesTableBody')

  const row = document.createElement('tr')

  row.innerHTML = `
    <td><input class="file-input" /></td>
    <td><input class="file-input" /></td>
    <td><button onclick="this.closest('tr').remove()">X</button></td>
  `

  tableBody.appendChild(row)
}

function getVariablesFromTable() {
  const rows = document.querySelectorAll('#variablesTableBody tr')
  const variables = {}

  rows.forEach((row) => {
    const key = row.children[0].querySelector('input')?.value?.trim()
    const value = row.children[1].querySelector('input')?.value

    if (!key) return

    variables[key] = value
  })

  return variables
}

// function to pull variables from config and render them in the tunables table, if there are any.

function renderVariables(variables = {}) {
  const tableBody = document.getElementById('variablesTableBody')

  // Clear existing UI
  tableBody.innerHTML = ''

  Object.entries(variables).forEach(([key, value]) => {
    const row = document.createElement('tr')

    row.innerHTML = `
      <td><input class="file-input" value="${escapeHtml(key)}" /></td>
      <td><input class="file-input" value="${escapeHtml(value)}" /></td>
      <td><button onclick="this.closest('tr').remove()">X</button></td>
    `

    tableBody.appendChild(row)
  })
}
let VALID_TUNABLES = {}

// Validates tunables. validates against list of tunables and the value expected
function validateTunablesTable() {
  const rows = document.querySelectorAll('#tunablesTableBody tr')
  const errorContainer = document.getElementById('tunableErrorContainer')

  errorContainer.innerText = ''

  let hasError = false
  const errors = []

  for (const row of rows) {
    const keyInput = row.children[0].querySelector('input')
    const valueInput = row.children[1].querySelector('input')

    if (!keyInput || !valueInput) continue

    const key = keyInput.value.trim()
    const value = valueInput.value.trim()

    let error = ''

    // Reset styles
    keyInput.style.color = 'white'
    valueInput.style.color = 'white'

    // Validate key
    if (key && !VALID_TUNABLES[key]) {
      const match = Object.keys(VALID_TUNABLES).find(
        (t) => t.toLowerCase() === key.toLowerCase()
      )

      keyInput.style.color = 'red'
      valueInput.style.color = 'red'

      error = match
        ? `Invalid tunable "${key}". Did you mean "${match}"?`
        : `Invalid tunable "${key}"`
    }
    // Validate value
    else if (key && value) {
      const expectedType = VALID_TUNABLES[key]

      if (expectedType === 'boolean') {
        if (value !== 'true' && value !== 'false') {
          valueInput.style.color = 'red'
          error = 'Value must be boolean (true/false)'
        }
      } else if (expectedType === 'number') {
        if (isNaN(Number(value))) {
          valueInput.style.color = 'red'
          error = 'Value must be a number'
        }
      } else if (expectedType?.type === 'enum') {
        if (!expectedType.values.includes(value)) {
          valueInput.style.color = 'red'
          error = `Value must be one of: ${expectedType.values.join(', ')}`
        }
      }
    }

    if (error) {
      hasError = true
      errors.push(error)
    }
  }

  errorContainer.innerText = errors.join('\n')
  return !hasError
}
// Function to copy selected config
function copyConfig() {
  const configValues = getConfigValues()

  var obj = {
    version: '0.2.0',
    configurations: [
      {
        request: 'launch',
        type: 'dfdl',
        name: `${configValues.name}`,
        schema: {
          path: configValues.schema,
          rootName: configValues.rootName,
          rootNamespace: configValues.rootNamespace,
        },
        data: configValues.data,
        debugServer: configValues.debugServer,
        infosetFormat: configValues.infosetFormat,
        infosetOutput: {
          type: configValues.infosetOutputType,
          path: configValues.infosetOutputFilePath,
        },
        tunables: configValues.tunables,
        variables: configValues.variables,
        tdmlConfig: {
          action: configValues.tdmlAction,
          name: configValues.tdmlName,
          path: configValues.tdmlPath,
        },
        trace: configValues.trace,
        stopOnEntry: configValues.stopOnEntry,
        useExistingServer: configValues.useExistingServer,
        validateSchemaBeforeDebug: configValues.validateSchemaBeforeDebug,
        openDataEditor: configValues.openDataEditor,
        openInfosetView: configValues.openInfosetView,
        openInfosetDiffView: configValues.openInfosetDiffView,
        daffodilDebugClasspath: configValues.daffodilDebugClasspath,
        dataEditor: {
          port: configValues.dataEditorPort,
          logging: {
            file: configValues.dataEditorLogFile,
            level: configValues.dataEditorLogLevel,
          },
        },
        dfdlDebugger: {
          daffodilVersion: configValues.dfdlDaffodilVersion,
          timeout: configValues.dfdlDebuggerTimeout,
          logging: {
            file: configValues.dfdlDebuggerLogFile,
            level: configValues.dfdlDebuggerLogLevel,
          },
        },
      },
    ],
  }

  vscode.postMessage({
    command: 'copyConfig',
    data: JSON.stringify(obj, null, 4),
  })
}

// Function to update config values in the webview
async function updateConfigValues(config) {
  document.getElementById('name').value = config.name
  document.getElementById('data').value = config.data
  document.getElementById('rootName').value = config.schema.rootName
  document.getElementById('rootNamespace').value = config.schema.rootNamespace
  document.getElementById('debugServer').value = parseInt(config.debugServer)
  document.getElementById('infosetFormat').value = config.infosetFormat
    ? config.infosetFormat
    : 'xml'
  document.getElementById('infosetOutputFilePath').value = config.infosetOutput[
    'path'
  ]
    ? config.infosetOutput['path']
    : config.infosetOutputFilePath
  document.getElementById('infosetOutputType').value = config.infosetOutput[
    'type'
  ]
    ? config.infosetOutput['type']
    : config.infosetOutputType
  document.getElementById('tdmlAction').value =
    config['tdmlConfig'] && config.tdmlConfig['action']
      ? config.tdmlConfig['action']
      : config.tdmlAction
  document.getElementById('tdmlName').value =
    config['tdmlConfig'] && config.tdmlConfig['name']
      ? config.tdmlConfig['name']
      : config.tdmlName
  document.getElementById('tdmlPath').value =
    config['tdmlConfig'] && config.tdmlConfig['path']
      ? config.tdmlConfig['path']
      : config.tdmlPath
  document.getElementById('openDataEditor').checked = config.openDataEditor
  document.getElementById('openInfosetDiffView').checked =
    config.openInfosetDiffView
  document.getElementById('openInfosetView').checked = config.openInfosetView
  document.getElementById('schema').value = config.schema.path
  document.getElementById('stopOnEntry').checked = config.stopOnEntry
  document.getElementById('trace').checked = config.trace
  document.getElementById('useExistingServer').checked =
    config.useExistingServer
  document.getElementById('validateSchemaBeforeDebug').checked =
    config.validateSchemaBeforeDebug
  document.getElementById('dataEditorPort').value = parseInt(
    config.dataEditor.port
  )
  document.getElementById('dataEditorLogFile').value =
    config.dataEditor.logging.file
  document.getElementById('dataEditorLogLevel').value =
    config.dataEditor.logging.level

  const dfdlDaffodilVersionSelect = document.getElementById(
    'dfdlDaffodilVersion'
  )
  if (dfdlDaffodilVersionSelect) {
    const currentVersion =
      config.dfdlDebugger?.daffodilVersion &&
      SUPPORTED_DAFFODIL_VERSIONS.includes(config.dfdlDebugger.daffodilVersion)
        ? config.dfdlDebugger.daffodilVersion
        : DEFAULT_DAFFODIL_VERSION

    dfdlDaffodilVersionSelect.value = currentVersion
  }
  document.getElementById('dfdlDebuggerTimeout').value =
    config.dfdlDebugger.timeout
  document.getElementById('dfdlDebuggerLogFile').value =
    config.dfdlDebugger.logging.file
  document.getElementById('dfdlDebuggerLogLevel').value =
    config.dfdlDebugger.logging.level

  renderTunables(config.tunables || {})
  renderVariables(config.variables || {})
  document
    .getElementById('tunablesTableBody')
    ?.addEventListener('blur', validateTunablesTable, true) // remove true and change blur to input if we want this to validate on each key

  // catches any invalid tunables on load.
  validateTunablesTable()
  updateInfosetOutputType()
  updateTDMLAction()

  /*
   * Remove all items from the daffodil debug classpath list/table.
   * This ensures that the list/table will only have the items for that
   * config. Also, ensures that the daffodil debug classpath list/table
   * is empty for a new config.
   */
  await clearDaffodilDebugClasspathList()
  if (config.daffodilDebugClasspath !== '') {
    await updateDaffodilDebugClasspathList(config.daffodilDebugClasspath)
  }

  updateInfosetOutputType()
}

// Function for updating the classpath input box
async function updateDaffodilDebugClasspath(message) {
  await updateDaffodilDebugClasspathList(message.value, ',')
}

// Function that gets called by default to create and update the hex web view
;(function main() {
  // Listener for getting messages/data from the extension
  window.addEventListener('message', async (event) => {
    const message = event.data

    switch (message.command) {
      case 'loadTunables':
        VALID_TUNABLES = message.tunables
        // validateTunablesTable()
        break
      case 'updateConfValues':
        await updateConfigValues(message.configValues)
        break
      case 'dataUpdate':
        document.getElementById('data').value = message.value
        break
      case 'schemaUpdate':
        document.getElementById('schema').value = message.value
        break
      case 'daffodilDebugClasspathUpdate':
        await updateDaffodilDebugClasspath(message)
        break
    }
  })

  // Wait for the webview to signal readiness before sending config.
  // Prevents the initial config message from being lost, ensuring launch.json
  // values are rendered on load.
  window.addEventListener('DOMContentLoaded', () => {
    // vscode is injected by extension
    if (typeof vscode !== 'undefined') {
      const configIndex = getConfigIndex()
      vscode.postMessage({
        command: 'updateConfigValue',
        configIndex: configIndex,
      })
    } else {
      console.error('vscode API not found')
    }
  })
})()
