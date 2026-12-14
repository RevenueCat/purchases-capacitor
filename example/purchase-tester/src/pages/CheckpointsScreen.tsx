import {
  IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput,
  IonItem, IonLabel, IonPage, IonSelect, IonSelectOption, IonTitle, IonToggle, IonToolbar,
} from '@ionic/react';
import {
  RevenueCatUI, FLOW_PRESENTATION_MODE, PAYWALL_PRESENTATION_RESULT, PAYWALL_RESULT,
} from '@revenuecat/purchases-capacitor-ui';
import type { CheckpointParams, PaywallPresenter } from '@revenuecat/purchases-capacitor-ui';
import { useEffect, useRef, useState } from 'react';

import CustomVariablesEditor from '../components/CustomVariablesEditor';

const CheckpointsScreen: React.FC = () => {
  const [identifier, setIdentifier] = useState('upgrade');
  const [mode, setMode] = useState(FLOW_PRESENTATION_MODE.DEFAULT);
  const [customVariables, setCustomVariables] = useState<Record<string, string | number | boolean>>({
    source: 'capacitor-tester', level: 12, premium: false,
  });
  const [customPresenter, setCustomPresenter] = useState(false);
  // 'auto' maps the paywall result; the others force that completion outcome.
  const [presenterOutcome, setPresenterOutcome] = useState<'auto' | PAYWALL_PRESENTATION_RESULT>('auto');
  // Read at completion time so presenters registered on an earlier render use the current outcome.
  const presenterOutcomeRef = useRef(presenterOutcome);
  presenterOutcomeRef.current = presenterOutcome;
  const [errorDialogMode, setErrorDialogMode] = useState<'off' | 'show' | 'useDefault' | 'suppress'>('off');
  const [log, setLog] = useState<string[]>([]);
  const removers = useRef(new Set<() => Promise<void>>());
  const mounted = useRef(true);
  const detachGeneration = useRef(0);
  const append = (message: string) => {
    if (mounted.current) setLog(current => [message, ...current].slice(0, 30));
  };
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      RevenueCatUI.setPaywallPresenter(null);
      removers.current.forEach(remove => { void remove(); });
      removers.current.clear();
    };
  }, []);

  const makePresenter = (label: string): PaywallPresenter => async (params, complete) => {
    append(`${label}: ${params.checkpointIdentifier} offering=${params.offering.identifier} mode=${params.presentationMode} vars=${JSON.stringify(params.customVariables)}`);
    const { result } = await RevenueCatUI.presentPaywall({ offering: params.offering });
    const forced = presenterOutcomeRef.current;
    const outcome = forced !== 'auto' ? forced
      : result === PAYWALL_RESULT.PURCHASED || result === PAYWALL_RESULT.RESTORED
        ? PAYWALL_PRESENTATION_RESULT.CONTINUED : PAYWALL_PRESENTATION_RESULT.NAVIGATED_BACK;
    append(`${label}: paywall ${result}, completing ${outcome}`);
    complete(outcome);
  };

  const extraParams = (): CheckpointParams => ({
    ...(customPresenter ? { paywallPresenter: makePresenter('Presenter') } : {}),
    ...(errorDialogMode !== 'off' ? {
      errorDialogFactory: error => {
        append(`Error dialog (${errorDialogMode}): ${JSON.stringify(error)}`);
        return errorDialogMode === 'show'
          ? { type: 'show', dialog: { message: `Custom: ${error.kind} (${error.code})`, primaryButtonTitle: 'Got it' } }
          : { type: errorDialogMode };
      },
    } : {}),
  });

  const run = async () => {
    append(`Starting ${identifier} (${mode})`);
    append(`Custom variables: ${JSON.stringify(customVariables)}`);
    const generation = detachGeneration.current;
    let passed = false;
    let remove: (() => Promise<void>) | undefined;
    try {
      remove = await RevenueCatUI.checkpoint(identifier, result => {
        passed = true;
        if (!mounted.current || generation !== detachGeneration.current) return;
        append(`Passed: ${JSON.stringify(result)}`);
        if (remove) removers.current.delete(remove);
      }, { customVariables, presentationMode: mode, ...extraParams() });
      if (!mounted.current || passed || generation !== detachGeneration.current) await remove();
      else removers.current.add(remove);
      append('Setup completed. Waiting for onPassed.');
    } catch (error) {
      append(`Setup failed: ${String(error)}`);
    }
  };
  const detach = () => {
    detachGeneration.current += 1;
    removers.current.forEach(remove => { void remove(); });
    removers.current.clear();
    append('Callbacks detached. Native UI is not dismissed.');
  };
  return (
    <IonPage>
      <IonHeader><IonToolbar>
        <IonButtons slot="start"><IonBackButton defaultHref="/" /></IonButtons>
        <IonTitle>Checkpoints</IonTitle>
      </IonToolbar></IonHeader>
      <IonContent className="ion-padding">
        <p>Experimental API. Project access is required. Configure Purchases on the home screen first. Native dialogs handle errors.</p>
        <IonItem><IonLabel position="stacked">Checkpoint identifier</IonLabel>
          <IonInput value={identifier} onIonInput={event => setIdentifier(event.detail.value ?? '')} />
        </IonItem>
        <IonItem><IonLabel>Presentation</IonLabel>
          <IonSelect value={mode} onIonChange={event => setMode(event.detail.value)}>
            {Object.values(FLOW_PRESENTATION_MODE).map(value => <IonSelectOption key={value} value={value}>{value}</IonSelectOption>)}
          </IonSelect>
        </IonItem>
        <IonItem><IonLabel>Custom paywall presenter</IonLabel>
          <IonToggle checked={customPresenter} onIonChange={event => setCustomPresenter(event.detail.checked)} />
        </IonItem>
        <IonItem><IonLabel>Presenter outcome</IonLabel>
          <IonSelect value={presenterOutcome} onIonChange={event => setPresenterOutcome(event.detail.value)}>
            {['auto', ...Object.values(PAYWALL_PRESENTATION_RESULT)].map(value => <IonSelectOption key={value} value={value}>{value}</IonSelectOption>)}
          </IonSelect>
        </IonItem>
        <IonItem><IonLabel>Error dialog</IonLabel>
          <IonSelect value={errorDialogMode} onIonChange={event => setErrorDialogMode(event.detail.value)}>
            {['off', 'show', 'useDefault', 'suppress'].map(value => <IonSelectOption key={value} value={value}>{value}</IonSelectOption>)}
          </IonSelect>
        </IonItem>
        <IonButton onClick={() => { RevenueCatUI.setPaywallPresenter(makePresenter('Global presenter')); append('Global presenter set'); }}>Set global presenter</IonButton>
        <IonButton onClick={() => { RevenueCatUI.setPaywallPresenter(null); append('Global presenter cleared (null)'); }}>Clear global presenter</IonButton>
        <IonButton onClick={() => window.location.reload()}>Reload webview</IonButton>
        <CustomVariablesEditor variables={customVariables} onVariablesChanged={setCustomVariables} />
        <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(customVariables, null, 2)}</pre>
        <IonButton onClick={() => { void run(); }}>Run checkpoint</IonButton>
        <IonButton onClick={detach}>Detach callbacks</IonButton>
        {/* Delayed actions so they fire while the native paywall covers the page. */}
        <IonButton onClick={() => { void run(); setTimeout(detach, 4000); }}>Run, detach in 4s</IonButton>
        <IonButton onClick={() => { void run(); setTimeout(() => window.location.reload(), 4000); }}>Run, reload in 4s</IonButton>
        {log.map((message, index) => <pre key={index} style={{ whiteSpace: 'pre-wrap' }}>{message}</pre>)}
      </IonContent>
    </IonPage>
  );
};
export default CheckpointsScreen;
