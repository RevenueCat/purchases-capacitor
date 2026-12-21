export {};

type Listener = (event: any) => unknown;
const mockListeners = new Map<string, Set<Listener>>();
const mockNative = {
  addListener: jest.fn(async (eventName: string, listener: Listener) => {
    if (!mockListeners.has(eventName)) mockListeners.set(eventName, new Set());
    mockListeners.get(eventName)!.add(listener);
    return { remove: async () => void mockListeners.get(eventName)!.delete(listener) };
  }),
  checkpoint: jest.fn(async (_options: Record<string, unknown>) => undefined),
  completePaywallPresentation: jest.fn(async (_options: Record<string, unknown>) => undefined),
  resolveErrorDialog: jest.fn(async (_options: Record<string, unknown>) => undefined),
  detachPaywallPresenter: jest.fn(async (_options: Record<string, unknown>) => undefined),
  detachErrorDialogFactory: jest.fn(async (_options: Record<string, unknown>) => undefined),
};

jest.doMock(require.resolve('@capacitor/core', { paths: [`${__dirname}/../purchases-capacitor-ui`] }), () => ({
  ...jest.requireActual('@capacitor/core'),
  registerPlugin: () => mockNative,
  Capacitor: { getPlatform: () => 'ios' },
}));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const ui = require('../purchases-capacitor-ui/src/index');

const { RevenueCatUI, FLOW_PRESENTATION_MODE, PAYWALL_PRESENTATION_RESULT } = ui;

const PRESENT = 'checkpointPaywallPresentation';
const ERROR_DIALOG = 'checkpointErrorDialogRequested';
const listenerCount = () => [...mockListeners.values()].reduce((count, set) => count + set.size, 0);
const callId = (index = 0) => mockNative.checkpoint.mock.calls[index][0].callId as string;
const emit = (eventName: string, event: unknown) =>
  Promise.all([...(mockListeners.get(eventName) ?? [])].map((listener) => listener(event)));
const flush = () => new Promise((resolve) => setImmediate(resolve));
const offering = { identifier: 'default', availablePackages: [] };
const presentationParams = {
  checkpointIdentifier: 'upgrade',
  customVariables: { name: 'Taylor' },
  presentationMode: FLOW_PRESENTATION_MODE.MODAL_SHEET,
  offering,
};
const checkpointError = { kind: 'flowActionFailed', code: 2, message: 'Purchase failed' };

beforeEach(() => {
  mockListeners.clear();
  jest.clearAllMocks();
  RevenueCatUI.setPaywallPresenter(null);
  RevenueCatUI.setErrorDialogFactory(null);
});

describe('paywall presenter', () => {
  it('tells native when neither callback is set', async () => {
    await RevenueCatUI.checkpoint('upgrade', jest.fn());
    expect(mockNative.checkpoint).toHaveBeenCalledWith(
      expect.objectContaining({ hasErrorDialogFactory: false, useCustomPresenter: false }),
    );
    expect(mockListeners.has(PRESENT)).toBe(false);
    expect(mockListeners.has(ERROR_DIALOG)).toBe(false);
  });

  it('delivers the presentation request and completes it once', async () => {
    let complete: ((result: string) => void) | undefined;
    const paywallPresenter = jest.fn((_params, completion) => {
      complete = completion;
    });
    await RevenueCatUI.checkpoint('upgrade', jest.fn(), { paywallPresenter });
    expect(mockNative.checkpoint).toHaveBeenCalledWith(expect.objectContaining({ useCustomPresenter: true }));

    await emit(PRESENT, { callId: 'other', requestId: 'r0', params: presentationParams });
    expect(paywallPresenter).not.toHaveBeenCalled();

    await emit(PRESENT, { callId: callId(), requestId: 'r1', params: presentationParams });
    expect(paywallPresenter).toHaveBeenCalledWith(presentationParams, expect.any(Function));
    complete!(PAYWALL_PRESENTATION_RESULT.CONTINUED);
    complete!(PAYWALL_PRESENTATION_RESULT.CLOSED);
    expect(mockNative.completePaywallPresentation).toHaveBeenCalledTimes(1);
    expect(mockNative.completePaywallPresentation).toHaveBeenCalledWith({ requestId: 'r1', result: 'CONTINUED' });
    expect(mockListeners.get(PRESENT)!.size).toBe(1);
  });

  it('defaults missing custom variables to an empty object', async () => {
    const paywallPresenter = jest.fn();
    await RevenueCatUI.checkpoint('upgrade', jest.fn(), { paywallPresenter });
    const { customVariables: _ignored, ...params } = presentationParams;
    await emit(PRESENT, { callId: callId(), requestId: 'r1', params });
    expect(paywallPresenter.mock.calls[0][0].customVariables).toEqual({});
  });

  it.each([
    [
      'throws',
      () => {
        throw new Error('boom');
      },
    ],
    [
      'rejects',
      async () => {
        throw new Error('boom');
      },
    ],
  ])('navigates back when the presenter %s', async (_name, paywallPresenter) => {
    await RevenueCatUI.checkpoint('upgrade', jest.fn(), { paywallPresenter });
    await emit(PRESENT, { callId: callId(), requestId: 'r1', params: presentationParams });
    await flush();
    expect(mockNative.completePaywallPresentation).toHaveBeenCalledWith({ requestId: 'r1', result: 'NAVIGATED_BACK' });
  });

  it('resolving the presenter promise alone does not complete presentation', async () => {
    await RevenueCatUI.checkpoint('upgrade', jest.fn(), { paywallPresenter: async () => undefined });
    await emit(PRESENT, { callId: callId(), requestId: 'r1', params: presentationParams });
    await flush();
    expect(mockNative.completePaywallPresentation).not.toHaveBeenCalled();
  });

  it('stops listening after navigating back', async () => {
    const onPassed = jest.fn();
    await RevenueCatUI.checkpoint('upgrade', onPassed, {
      paywallPresenter: (_params: unknown, complete: (result: string) => void) =>
        complete(PAYWALL_PRESENTATION_RESULT.NAVIGATED_BACK),
    });
    await emit(PRESENT, { callId: callId(), requestId: 'r1', params: presentationParams });
    expect(listenerCount()).toBe(0);
  });

  it('uses the global presenter unless the call overrides it', async () => {
    const global = jest.fn();
    RevenueCatUI.setPaywallPresenter(global);
    await RevenueCatUI.checkpoint('first', jest.fn());
    await RevenueCatUI.checkpoint('second', jest.fn(), { paywallPresenter: null });
    const local = jest.fn();
    await RevenueCatUI.checkpoint('third', jest.fn(), { paywallPresenter: local });
    expect(mockNative.checkpoint.mock.calls.map(([options]) => options.useCustomPresenter)).toEqual([
      true,
      false,
      true,
    ]);

    // Each call keeps the presenter it captured when it started.
    RevenueCatUI.setPaywallPresenter(jest.fn());
    await emit(PRESENT, { callId: callId(0), requestId: 'r1', params: presentationParams });
    await emit(PRESENT, { callId: callId(2), requestId: 'r3', params: presentationParams });
    expect(global).toHaveBeenCalledTimes(1);
    expect(local).toHaveBeenCalledTimes(1);
  });
});

describe('remove', () => {
  it('detaches the presenter with the active request and cancels error dialogs once', async () => {
    const remove = await RevenueCatUI.checkpoint('upgrade', jest.fn(), {
      paywallPresenter: jest.fn(),
      errorDialogFactory: () => ({ type: 'suppress' }),
    });
    await emit(PRESENT, { callId: callId(), requestId: 'r1', params: presentationParams });
    await remove();
    await remove();
    expect(mockNative.detachPaywallPresenter).toHaveBeenCalledTimes(1);
    expect(mockNative.detachPaywallPresenter).toHaveBeenCalledWith({ callId: callId(), activeRequestId: 'r1' });
    expect(mockNative.detachErrorDialogFactory).toHaveBeenCalledTimes(1);
    expect(mockNative.detachErrorDialogFactory).toHaveBeenCalledWith({ callId: callId() });
    expect(listenerCount()).toBe(0);
  });

  it('passes no active request once the presentation completed', async () => {
    const remove = await RevenueCatUI.checkpoint('upgrade', jest.fn(), {
      paywallPresenter: (_params: unknown, complete: (result: string) => void) =>
        complete(PAYWALL_PRESENTATION_RESULT.CLOSED),
    });
    await emit(PRESENT, { callId: callId(), requestId: 'r1', params: presentationParams });
    await remove();
    expect(mockNative.detachPaywallPresenter).toHaveBeenCalledWith({ callId: callId(), activeRequestId: null });
    expect(mockNative.detachErrorDialogFactory).not.toHaveBeenCalled();
  });

  it('ignores presentation requests queued while removing', async () => {
    const paywallPresenter = jest.fn();
    const remove = await RevenueCatUI.checkpoint('upgrade', jest.fn(), { paywallPresenter });
    const [queued] = [...mockListeners.get(PRESENT)!];
    await remove();
    queued({ callId: callId(), requestId: 'r1', params: presentationParams });
    expect(paywallPresenter).not.toHaveBeenCalled();
  });

  it('keeps the other checkpoint presenter active while one checkpoint detaches', async () => {
    const first = jest.fn();
    const second = jest.fn();
    const removeFirst = await RevenueCatUI.checkpoint('first', jest.fn(), { paywallPresenter: first });
    const removeSecond = await RevenueCatUI.checkpoint('second', jest.fn(), { paywallPresenter: second });
    const queued = [...mockListeners.get(PRESENT)!];
    let finishDetach!: () => void;
    mockNative.detachPaywallPresenter.mockImplementationOnce(
      () => new Promise<undefined>((resolve) => (finishDetach = () => resolve(undefined))),
    );

    const removing = removeFirst();
    expect(mockNative.detachPaywallPresenter.mock.calls).toEqual([[{ callId: callId(0), activeRequestId: null }]]);
    for (const listener of queued) {
      listener({ callId: callId(0), requestId: 'old', params: presentationParams });
    }
    expect(first).not.toHaveBeenCalled();
    expect(second).not.toHaveBeenCalled();

    await emit(PRESENT, { callId: callId(1), requestId: 'live', params: presentationParams });
    expect(second).toHaveBeenCalledTimes(1);
    second.mock.calls[0][1](PAYWALL_PRESENTATION_RESULT.CLOSED);
    expect(mockNative.completePaywallPresentation.mock.calls).toEqual([[{ requestId: 'live', result: 'CLOSED' }]]);
    finishDetach();
    await removing;
    await removeSecond();
  });

  it('still completes the active presentation after removing', async () => {
    let complete: ((result: string) => void) | undefined;
    const remove = await RevenueCatUI.checkpoint('upgrade', jest.fn(), {
      paywallPresenter: (_params: unknown, completion: (result: string) => void) => {
        complete = completion;
      },
    });
    await emit(PRESENT, { callId: callId(), requestId: 'r1', params: presentationParams });
    await remove();
    // Native keeps the active request open until the app-owned UI completes it.
    complete!(PAYWALL_PRESENTATION_RESULT.CLOSED);
    expect(mockNative.completePaywallPresentation).toHaveBeenCalledWith({ requestId: 'r1', result: 'CLOSED' });
  });

  it('does not detach natively when neither callback is set', async () => {
    const remove = await RevenueCatUI.checkpoint('upgrade', jest.fn());
    await remove();
    expect(mockNative.detachPaywallPresenter).not.toHaveBeenCalled();
    expect(mockNative.detachErrorDialogFactory).not.toHaveBeenCalled();
  });

  it('removes every listener when native setup rejects', async () => {
    mockNative.checkpoint.mockRejectedValueOnce(new Error('Configure Purchases first'));
    await expect(
      RevenueCatUI.checkpoint('upgrade', jest.fn(), {
        paywallPresenter: jest.fn(),
        errorDialogFactory: () => ({ type: 'suppress' }),
      }),
    ).rejects.toThrow('Configure Purchases first');
    expect(listenerCount()).toBe(0);
    expect(mockNative.detachPaywallPresenter).not.toHaveBeenCalled();
  });

  it('removes registered listeners when a later registration fails', async () => {
    mockNative.addListener.mockImplementationOnce(mockNative.addListener.getMockImplementation()!);
    mockNative.addListener.mockRejectedValueOnce(new Error('registration failed'));
    await expect(
      RevenueCatUI.checkpoint('upgrade', jest.fn(), { errorDialogFactory: () => ({ type: 'suppress' }) }),
    ).rejects.toThrow('registration failed');
    expect(listenerCount()).toBe(0);
    expect(mockNative.checkpoint).not.toHaveBeenCalled();
  });
});

describe('error dialog factory', () => {
  it('captures the app-wide factory before setup and keeps it through replacement and clearing', async () => {
    const first = jest.fn(() => ({ type: 'suppress' }));
    const second = jest.fn(async () => ({ type: 'useDefault' }));
    RevenueCatUI.setErrorDialogFactory(first);
    const startingFirst = RevenueCatUI.checkpoint('first', jest.fn());
    RevenueCatUI.setErrorDialogFactory(second);
    const startingSecond = RevenueCatUI.checkpoint('second', jest.fn(), { errorDialogFactory: undefined });
    RevenueCatUI.setErrorDialogFactory(null);
    await Promise.all([startingFirst, startingSecond]);
    await RevenueCatUI.checkpoint('third', jest.fn());

    expect(mockNative.checkpoint.mock.calls.map(([options]) => options.hasErrorDialogFactory)).toEqual([
      true,
      true,
      false,
    ]);
    await emit(ERROR_DIALOG, { callId: callId(0), requestId: 'r1', error: checkpointError });
    await emit(ERROR_DIALOG, { callId: callId(1), requestId: 'r2', error: checkpointError });
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
    expect(mockNative.resolveErrorDialog.mock.calls).toEqual([
      [{ requestId: 'r1', type: 'suppress' }],
      [{ requestId: 'r2', type: 'useDefault' }],
    ]);
  });

  it('overrides the registered factory for one call', async () => {
    const appWide = jest.fn(() => ({ type: 'suppress' }));
    RevenueCatUI.setErrorDialogFactory(appWide);
    const local = jest.fn(() => ({ type: 'show', dialog: { message: 'Try again', primaryButtonTitle: 'OK' } }));
    await RevenueCatUI.checkpoint('override', jest.fn(), { errorDialogFactory: local });
    await emit(ERROR_DIALOG, { callId: callId(0), requestId: 'r1', error: checkpointError });
    expect(local).toHaveBeenCalledWith(checkpointError);
    expect(appWide).not.toHaveBeenCalled();
    expect(mockNative.resolveErrorDialog).toHaveBeenCalledWith({
      requestId: 'r1',
      type: 'show',
      message: 'Try again',
      buttonTitle: 'OK',
    });

    await RevenueCatUI.checkpoint('inherit', jest.fn());
    await emit(ERROR_DIALOG, { callId: callId(1), requestId: 'r2', error: checkpointError });
    expect(appWide).toHaveBeenCalledWith(checkpointError);
  });

  const request = async (errorDialogFactory: (error: unknown) => unknown) => {
    await RevenueCatUI.checkpoint('upgrade', jest.fn(), { errorDialogFactory });
    expect(mockNative.checkpoint).toHaveBeenCalledWith(expect.objectContaining({ hasErrorDialogFactory: true }));
    await emit(ERROR_DIALOG, { callId: 'other', requestId: 'r0', error: checkpointError });
    await emit(ERROR_DIALOG, { callId: callId(), requestId: 'r1', error: checkpointError });
    return mockNative.resolveErrorDialog.mock.calls.map(([options]) => options);
  };

  it('sends custom dialog content', async () => {
    const factory = jest.fn(() => ({ type: 'show', dialog: { message: 'Try again', primaryButtonTitle: 'OK' } }));
    expect(await request(factory)).toEqual([
      { requestId: 'r1', type: 'show', message: 'Try again', buttonTitle: 'OK' },
    ]);
    expect(factory).toHaveBeenCalledWith(checkpointError);
  });

  it.each(['useDefault', 'suppress'])('sends %s', async (type) => {
    expect(await request(async () => ({ type }))).toEqual([{ requestId: 'r1', type }]);
  });

  it.each([
    [
      'throws',
      () => {
        throw new Error('boom');
      },
    ],
    [
      'rejects',
      async () => {
        throw new Error('boom');
      },
    ],
    ['returns an empty message', () => ({ type: 'show', dialog: { message: '', primaryButtonTitle: 'OK' } })],
    ['returns an unknown type', () => ({ type: 'retry' })],
    ['returns nothing', () => undefined],
  ])('uses the default dialog when the factory %s', async (_name, factory) => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(await request(factory)).toEqual([{ requestId: 'r1', type: 'useDefault' }]);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('skips the factory for a queued error dialog request once removal starts', async () => {
    const factory = jest.fn(() => ({ type: 'suppress' }));
    const remove = await RevenueCatUI.checkpoint('upgrade', jest.fn(), { errorDialogFactory: factory });
    const [queued] = mockListeners.get(ERROR_DIALOG)!;

    const removing = remove();
    await queued({ callId: callId(), requestId: 'r1', error: checkpointError });
    await removing;

    expect(factory).not.toHaveBeenCalled();
    expect(mockNative.resolveErrorDialog).not.toHaveBeenCalled();
  });

  it('ignores a late inherited factory result after removal and keeps other calls active', async () => {
    let resolveOutcome: (value: unknown) => void = () => undefined;
    RevenueCatUI.setErrorDialogFactory(() => new Promise((resolve) => (resolveOutcome = resolve)));
    const remove = await RevenueCatUI.checkpoint('first', jest.fn());
    const pending = emit(ERROR_DIALOG, { callId: callId(0), requestId: 'r1', error: checkpointError });
    RevenueCatUI.setErrorDialogFactory(() => ({ type: 'useDefault' }));
    await RevenueCatUI.checkpoint('second', jest.fn());
    await remove();
    resolveOutcome({ type: 'suppress' });
    await pending;
    await emit(ERROR_DIALOG, { callId: callId(1), requestId: 'r2', error: checkpointError });
    expect(mockNative.detachErrorDialogFactory.mock.calls).toEqual([[{ callId: callId(0) }]]);
    expect(mockNative.resolveErrorDialog.mock.calls).toEqual([[{ requestId: 'r2', type: 'useDefault' }]]);
  });
});

it('accepts a presenter and error dialog factory on web and still rejects checkpoints', async () => {
  const { RevenueCatUIWeb } = await import('../purchases-capacitor-ui/src/web');
  const web = new RevenueCatUIWeb();
  expect(() => web.setPaywallPresenter(jest.fn())).not.toThrow();
  expect(() => web.setErrorDialogFactory(() => ({ type: 'suppress' }))).not.toThrow();
  await expect(web.checkpoint('upgrade', jest.fn(), { paywallPresenter: jest.fn() })).rejects.toThrow(
    /native iOS or Android/,
  );
});
