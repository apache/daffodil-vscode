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

import * as assert from 'assert'
import * as utils from '../../utils'
import { VSCodeLaunchConfigArgs } from '../../classes/vscode-launch'

suite('Utils Test Suite', () => {
  var name = 'Default Config'
  var request = 'launch'
  var type = 'dfdl'

  var defaultConfig: VSCodeLaunchConfigArgs = {
    name: 'Default Config',
    request: 'launch',
    type: 'dfdl',
    schema: {
      path: '${command:AskForSchemaName}',
      rootName: null,
      rootNamespace: null,
    },
    data: '${command:AskForDataName}',
    debugServer: 4711,
    infosetFormat: 'xml',
    infosetOutput: {
      type: 'file',
      path: '${workspaceFolder}/target/infoset.xml',
    },
    tdmlConfig: {
      action: 'generate',
      name: 'Default Test Case',
      path: '${command:AskForValidatedTDMLPath}',
    },
    metadata: {
      vscodeVersion: '',
      extensionVersion: '',
      daffodilVersion: '3.11.0',
    },
    stopOnEntry: true,
    useExistingServer: false,
    validateSchemaBeforeDebug: true,
    trace: true,
    openDataEditor: false,
    openInfosetView: false,
    openInfosetDiffView: false,
    daffodilDebugClasspath: [],
    dataEditor: {
      port: 9000,
      logging: {
        file: '',
        level: 'info',
      },
    },
    dfdlDebugger: {
      daffodilVersion: '4.3.1',
      timeout: '10s',
      logging: {
        level: 'INFO',
        file: '${workspaceFolder}/daffodil-debugger.log',
      },
    },
  }

  test('Default config', async () => {
    const config = utils.getConfig({ name: name, request: request, type: type })
    const { metadata: actualMetadata, ...actualConfig } = config
    const { metadata: _expectedMetadata, ...expectedConfig } = defaultConfig

    assert.deepStrictEqual(actualConfig, expectedConfig)
    assert.deepStrictEqual(
      Object.keys(actualMetadata).sort(),
      Object.keys(defaultConfig.metadata).sort()
    )
    for (const value of Object.values(actualMetadata)) {
      assert.strictEqual(typeof value, 'string')
    }
  })

  test('Existing config keeps its Daffodil version', () => {
    const config = utils.getConfig({
      name,
      request,
      type,
      dfdlDebugger: { ...defaultConfig.dfdlDebugger, daffodilVersion: '4.2.0' },
    })
    assert.strictEqual(config.dfdlDebugger.daffodilVersion, '4.2.0')
  })

  test('Get current config', async () => {
    assert.strictEqual(undefined, utils.getCurrentConfig())
  })

  test('Setting current config', async () => {
    // Check current config not set
    assert.strictEqual(undefined, utils.getCurrentConfig())
    utils.setCurrentConfig(defaultConfig)
    // Check current config is now set
    assert.notStrictEqual(undefined, utils.getCurrentConfig())
    assert.strictEqual(
      JSON.stringify(defaultConfig),
      JSON.stringify(utils.getCurrentConfig())
    )
  })

  test('Data editor file provider returns launch config data as a promise', async () => {
    const data = '/path/to/PNG/PngSuite-2013jan13/basi3p02.png'
    const fileProvider = utils.getDataEditorFileProvider({
      ...defaultConfig,
      data,
    })
    const result = fileProvider.getFile()

    assert.strictEqual(typeof result.then, 'function')
    assert.strictEqual(await result, data)
  })

  test('Data editor file provider applies file formatter', async () => {
    const data = '${workspaceFolder}/input/data.txt'
    const fileProvider = utils.getDataEditorFileProvider({
      ...defaultConfig,
      data,
    })

    assert.strictEqual(
      await fileProvider.getFile((file) =>
        file.replace('${workspaceFolder}', '/workspace')
      ),
      '/workspace/input/data.txt'
    )
  })
})
