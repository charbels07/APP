/**
 * The magnifying glass of the universal bar. It opens one window, the one that was "Write to
 * model": say or write a sentence, then see it on the board (owner's request, 1 December 2026:
 * no tabs, no other tool, no title). "Find" and "A new word" were its other tabs: removed, do not
 * bring them back unless asked. The overlay kinds `search` and `model` both open it.
 */
import React from 'react';
import { useApp, useBack } from '../../state/AppState';
import { Panel } from '../common';
import { useSeen } from '../Seen';
import { ModelBody } from './ModelPanel';

export function ToolsPanel() {
  const app = useApp();
  const onBack = useBack();
  // For the app's team (families who agreed): the window was on screen.
  useSeen('model');
  return (
    // No title on screen; a screen reader still hears what the window is.
    <Panel title={app.t.search} hideTitle onClose={() => app.setOverlay(null)} onBack={onBack}>
      <ModelBody />
    </Panel>
  );
}
