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

import { afterEach, describe, expect, it, vi } from 'vitest'
import * as vscode from 'vscode'
import {
  getSvelteWebviewInitializer,
  startSvelteWebviewInitializer,
} from '../../../dataEditor/ui/svelteWebviewInitializer'
import { isUIDebugAttached, setUIDebugSessionId } from 'stores/states.svelte'
import { getDFDLDebugSessionId } from '../../../dataEditor/include/utils'
import { vscode as webviewVSCode } from 'utilities/vscode'
import path from 'path'

vi.mock('vscode', () => ({
  debug: { activeDebugSession: undefined },
  window: {},
  ViewColumn: { Active: -1, Two: 2 },
}))

const debug = vscode.debug as unknown as {
  activeDebugSession:
    | { id: string; type: string; configuration: { data: string } }
    | undefined
}
startSvelteWebviewInitializer({} as vscode.ExtensionContext)
const initializer = getSvelteWebviewInitializer()
const dataFile = '/test/input data.bin'

afterEach(() => {
  debug.activeDebugSession = undefined
  setUIDebugSessionId('')
  vi.unstubAllGlobals()
})

describe('Data editor debugger attachment', () => {
  it('matches a relative debug data path against a manually selected absolute path', () => {
    const session = {
      id: 'relative-data',
      type: 'dfdl',
      configuration: {
        data: 'inputs/../input data.bin',
        openDataEditor: false,
      },
      workspaceFolder: { uri: { fsPath: path.resolve('/test') } },
    } as unknown as vscode.DebugSession

    expect(getDFDLDebugSessionId(dataFile, session)).toBe(session.id)
    expect(getDFDLDebugSessionId('/other/input data.bin', session)).toBe('')
  })

  it.each([undefined, '', 123])(
    'ignores a session with an invalid data path %j',
    (data) => {
      const session = {
        id: 'invalid-data',
        type: 'dfdl',
        configuration: { data },
      } as unknown as vscode.DebugSession

      expect(getDFDLDebugSessionId(dataFile, session)).toBe('')
    }
  )

  it('enables the viewport bytePos1b listener for the DFDL input file', () => {
    debug.activeDebugSession = {
      id: 'session-a',
      type: 'dfdl',
      configuration: { data: dataFile },
    }
    const attributes = initializer.getAttributes(dataFile)

    expect(attributes.msgId).toBe('session-a')
    setUIDebugSessionId(getDFDLDebugSessionId(dataFile))
    expect(isUIDebugAttached('session-a')).toBe(true)
    expect(attributes.column).toBe(vscode.ViewColumn.Two)
    expect(attributes.title).toBe('input data.bin')
  })

  it.each([
    undefined,
    {
      id: 'session-b',
      type: 'dfdl',
      configuration: { data: '/test/other.bin' },
    },
    { id: 'session-b', type: 'other', configuration: { data: dataFile } },
  ])('does not attach an unrelated editor for session %j', (session) => {
    debug.activeDebugSession = session
    const attributes = initializer.getAttributes(dataFile)

    expect(isUIDebugAttached(attributes.msgId)).toBe(false)
    expect(attributes.column).toBe(vscode.ViewColumn.Active)
  })
})

describe('Data editor debug message isolation', () => {
  it('rejects another session even when the editors have the same basename', () => {
    debug.activeDebugSession = {
      id: 'session-a',
      type: 'dfdl',
      configuration: { data: dataFile },
    }
    const first = initializer.getAttributes(dataFile)
    debug.activeDebugSession = {
      id: 'session-b',
      type: 'dfdl',
      configuration: { data: '/other/input data.bin' },
    }
    const second = initializer.getAttributes('/other/input data.bin')

    expect(first.msgId).not.toBe(second.msgId)
    setUIDebugSessionId(first.msgId)
    expect(isUIDebugAttached(second.msgId)).toBe(false)
    expect(isUIDebugAttached(first.msgId)).toBe(true)
    expect(getDFDLDebugSessionId(dataFile)).toBe('')
  })

  it('filters both the editor ID and originating debug session before updating UI', () => {
    const target = new EventTarget()
    vi.stubGlobal('window', target)
    const highlight = vi.fn()
    webviewVSCode.getMessenger('editor-a').addListener('bytePos1b', (data) => {
      if (isUIDebugAttached(data.debugSessionId)) highlight(data.bytePos1b)
    })
    const sendPosition = (id: string, debugSessionId: string) => {
      const event = new Event('bytePos1b')
      Object.assign(event, {
        detail: { id, data: { bytePos1b: 42, debugSessionId } },
      })
      target.dispatchEvent(event)
    }

    // An editor opened before debugging must ignore positions until attached.
    sendPosition('editor-a', 'session-a')
    setUIDebugSessionId('session-a')
    sendPosition('editor-b', 'session-a')
    sendPosition('editor-a', 'session-b')
    sendPosition('editor-a', '')
    expect(highlight).not.toHaveBeenCalled()
    sendPosition('editor-a', 'session-a')
    expect(highlight).toHaveBeenCalledExactlyOnceWith(42)

    // Restarting and terminating a session invalidates queued old positions.
    highlight.mockClear()
    setUIDebugSessionId('session-b')
    sendPosition('editor-a', 'session-a')
    expect(highlight).not.toHaveBeenCalled()
    sendPosition('editor-a', 'session-b')
    expect(highlight).toHaveBeenCalledExactlyOnceWith(42)
    highlight.mockClear()
    setUIDebugSessionId('')
    sendPosition('editor-a', 'session-b')
    sendPosition('editor-a', '')
    expect(highlight).not.toHaveBeenCalled()
  })
})
