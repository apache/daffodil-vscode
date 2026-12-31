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
import type * as vscode from 'vscode'
import { DataEditorClient } from '../../../dataEditor/dataEditorClient'
import type { DataEditorUI } from '../../../dataEditor/ui/svelteWebviewInitializer'
import type { IConfig } from '../../../dataEditor/config'
import { VSCodeDialogFileProvider } from '../../../dataEditor/include/utils'

const events = vi.hoisted(() => {
  function event<T>() {
    const listeners = new Set<(value: T) => void>()
    return {
      subscribe: (listener: (value: T) => void) => {
        listeners.add(listener)
        return { dispose: () => listeners.delete(listener) }
      },
      fire: (value: T) => listeners.forEach((listener) => listener(value)),
    }
  }
  return {
    start: event<vscode.DebugSession>(),
    active: event<vscode.DebugSession | undefined>(),
    terminate: event<vscode.DebugSession>(),
    custom: event<vscode.DebugSessionCustomEvent>(),
    debug: { activeDebugSession: undefined as vscode.DebugSession | undefined },
    showOpenDialog: vi.fn(),
  }
})

vi.mock('vscode', () => ({
  debug: Object.assign(events.debug, {
    onDidStartDebugSession: events.start.subscribe,
    onDidChangeActiveDebugSession: events.active.subscribe,
    onDidTerminateDebugSession: events.terminate.subscribe,
    onDidReceiveDebugSessionCustomEvent: events.custom.subscribe,
  }),
  window: { showOpenDialog: events.showOpenDialog },
}))
vi.mock('../../../dataEditor/config', () => ({}))
vi.mock('../../../utils', () => ({ osCheck: vi.fn() }))

const clients: DataEditorClient[] = []
function editor(file: string) {
  const panel = {
    postMessage: vi.fn(),
    onDidDispose: vi.fn(),
    dispose: vi.fn(),
  }
  clients.push(
    new DataEditorClient(
      { subscriptions: [] } as unknown as vscode.ExtensionContext,
      {} as IConfig,
      file,
      panel as unknown as DataEditorUI
    )
  )
  return panel
}
function session(id: string, data: string, type = 'dfdl') {
  return { id, type, configuration: { data } } as vscode.DebugSession
}
function position(session: vscode.DebugSession) {
  events.custom.fire({
    session,
    event: 'daffodil.data',
    body: { bytePos1b: 42 },
  })
}

afterEach(async () => {
  await Promise.all(clients.splice(0).map((client) => client.dispose()))
  events.debug.activeDebugSession = undefined
  events.showOpenDialog.mockReset()
})

describe('Data editor debug event routing', () => {
  it('tracks the active session when its data file is selected manually with auto-open disabled', async () => {
    const active = session('manual', '/first/subdir/../data.bin')
    active.configuration.openDataEditor = false
    events.debug.activeDebugSession = active
    events.showOpenDialog.mockResolvedValue([{ fsPath: '/first/data.bin' }])

    const panel = editor(await VSCodeDialogFileProvider.getFile())
    const unrelated = editor('/second/data.bin')
    position(active)

    expect(events.showOpenDialog).toHaveBeenCalledOnce()
    expect(panel.postMessage).toHaveBeenCalledExactlyOnceWith('bytePos1b', {
      bytePos1b: 42,
      debugSessionId: 'manual',
    })
    expect(unrelated.postMessage).not.toHaveBeenCalled()
  })

  it('attaches a manually opened editor on the next matching position when it missed session startup', () => {
    const running = session('running', '/first/data.bin')
    running.configuration.openDataEditor = false
    events.start.fire(running)
    // No active-session snapshot is available while the editor is created.
    const panel = editor('/first/data.bin')
    const unrelated = editor('/second/data.bin')
    position(running)

    expect(panel.postMessage.mock.calls).toEqual([
      ['debugSession', { debugSessionId: 'running' }],
      ['bytePos1b', { bytePos1b: 42, debugSessionId: 'running' }],
    ])
    expect(unrelated.postMessage).not.toHaveBeenCalled()

    // Attachment is sent once, before the UI receives the first position.
    panel.postMessage.mockClear()
    position(running)
    expect(panel.postMessage).toHaveBeenCalledExactlyOnceWith('bytePos1b', {
      bytePos1b: 42,
      debugSessionId: 'running',
    })
  })

  it('only forwards a position to the editor associated with its originating session', () => {
    const firstSession = session('session-a', '/first/data.bin')
    events.debug.activeDebugSession = firstSession
    const first = editor('/first/data.bin')
    const secondSession = session('session-b', '/second/data.bin')
    events.debug.activeDebugSession = secondSession
    const second = editor('/second/data.bin')
    const unrelated = editor('/third/data.bin')

    // The event source, not the currently focused session, owns the position.
    position(firstSession)
    expect(first.postMessage).toHaveBeenCalledExactlyOnceWith('bytePos1b', {
      bytePos1b: 42,
      debugSessionId: firstSession.id,
    })
    expect(second.postMessage).not.toHaveBeenCalled()
    expect(unrelated.postMessage).not.toHaveBeenCalled()

    position(secondSession)
    expect(second.postMessage).toHaveBeenCalledExactlyOnceWith('bytePos1b', {
      bytePos1b: 42,
      debugSessionId: secondSession.id,
    })
    expect(first.postMessage).toHaveBeenCalledTimes(1)
    expect(unrelated.postMessage).not.toHaveBeenCalled()
  })

  it('attaches an already open editor and rejects stale events after a restart or termination', () => {
    const panel = editor('/first/data.bin')
    const oldSession = session('old', '/first/data.bin')
    position(session('unrelated', '/second/data.bin'))
    expect(panel.postMessage).not.toHaveBeenCalled()

    events.start.fire(oldSession)
    expect(panel.postMessage).toHaveBeenLastCalledWith('debugSession', {
      debugSessionId: 'old',
    })
    position(oldSession)
    expect(panel.postMessage).toHaveBeenLastCalledWith('bytePos1b', {
      bytePos1b: 42,
      debugSessionId: 'old',
    })

    const newSession = session('new', '/first/data.bin')
    events.start.fire(newSession)
    expect(panel.postMessage).toHaveBeenLastCalledWith('debugSession', {
      debugSessionId: 'new',
    })
    panel.postMessage.mockClear()
    events.terminate.fire(oldSession)
    position(oldSession)
    expect(panel.postMessage).not.toHaveBeenCalled()
    position(newSession)
    expect(panel.postMessage).toHaveBeenCalledExactlyOnceWith('bytePos1b', {
      bytePos1b: 42,
      debugSessionId: 'new',
    })

    events.terminate.fire(newSession)
    expect(panel.postMessage).toHaveBeenLastCalledWith('debugSession', {
      debugSessionId: '',
    })
    panel.postMessage.mockClear()
    position(newSession)
    expect(panel.postMessage).not.toHaveBeenCalled()
  })

  it('ignores unrelated session activation and non-DFDL events', () => {
    const attached = session('attached', '/first/data.bin')
    events.debug.activeDebugSession = attached
    const panel = editor('/first/data.bin')
    events.active.fire(session('other-file', '/second/data.bin'))
    events.start.fire(session('other-debugger', '/first/data.bin', 'other'))
    events.active.fire(undefined)
    position(session('other-debugger', '/first/data.bin', 'other'))
    events.custom.fire({
      session: attached,
      event: 'daffodil.infoset',
      body: {},
    })
    expect(panel.postMessage).not.toHaveBeenCalled()
    position(attached)
    expect(panel.postMessage).toHaveBeenCalledExactlyOnceWith('bytePos1b', {
      bytePos1b: 42,
      debugSessionId: 'attached',
    })
  })
})
