import { useEffect } from 'react'
import { useProfile } from './hooks/useProfile'
import { useCatalog } from './hooks/useCatalog'
import { applyThemeToRoot, DEFAULT_THEME } from './data/themes'
import JoinScreen from './screens/JoinScreen'
import CatalogScreen from './screens/CatalogScreen'

export default function App() {
  const { profile, loading, createProfile, selectProfile, updateProfile, signOut } = useProfile()
  const catalog = useCatalog()

  // Aplica o MEU tema no site inteiro (ou o padrão no login).
  useEffect(() => {
    applyThemeToRoot(profile?.theme || DEFAULT_THEME)
  }, [profile?.theme])

  // No modo local, mantém a lista de perfis em sincronia com o perfil ativo.
  useEffect(() => {
    if (catalog.localMode && profile) catalog.upsertLocalProfile(profile)
  }, [profile, catalog.localMode])

  async function handleUpdate(patch) {
    const next = await updateProfile(patch)
    if (catalog.localMode) catalog.upsertLocalProfile(next)
    return next
  }

  if (!profile) {
    return (
      <JoinScreen
        onCreate={createProfile}
        onSelect={selectProfile}
        existingProfiles={catalog.profiles}
        catalogLoading={catalog.loading}
        loading={loading}
      />
    )
  }

  return (
    <CatalogScreen
      profile={profile}
      catalog={catalog}
      onUpdateProfile={handleUpdate}
      onSignOut={signOut}
    />
  )
}
