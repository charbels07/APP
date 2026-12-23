/** "Who are you?": parent / relative or professional. Decides the journey after sign-up. */
import React, { useState } from 'react';
import type { Role } from '../../backend/types';
import { useSession } from '../../state/Session';
import { C } from '../theme';
import { Cards, ChoiceCard, LinkBtn, StartLayout, T } from './StartLayout';

/** `role`: the answer given before, when the person comes back to it. */
export function RoleChoice({ role: given }: { role?: Role }) {
  const { s, go } = useSession();
  const [role, setRole] = useState<Role | undefined>(given);
  return (
    <StartLayout
      title={s.roleTitle}
      onBack={() => go({ name: 'welcome' })}
      progress={0.05}
      next={{ label: s.continue, disabled: !role, onPress: () => role && go({ name: 'auth', mode: 'signUp', role }) }}
    >
      <Cards radio={s.roleTitle}>
        <ChoiceCard icon="heart" title={s.roleParent} text={s.roleParentText} selected={role === 'parent'} onPress={() => setRole('parent')} />
        <ChoiceCard icon="briefcase" title={s.rolePro} text={s.roleProText} selected={role === 'pro'} onPress={() => setRole('pro')} />
      </Cards>
      <T style={{ color: C.textMuted, fontSize: 14, textAlign: 'center' }}>{s.roleProNote}</T>
      <LinkBtn label={s.haveAccount} onPress={() => go({ name: 'auth', mode: 'signIn', role: 'parent' })} />
    </StartLayout>
  );
}
