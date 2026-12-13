import { useEffect } from 'react'
import { useProfile } from './hooks/useProfile'
import { useCatalog } from './hooks/useCatalog'
import JoinScreen from './screens/JoinScreen'
import CatalogScreen from './screens/CatalogScreen'

export default function App() {
  const { profile, loading, createProfile, updateProfile, signOut } = useProfile()
  const catalog = useCatalog()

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
    return <JoinScreen onCreate={createProfile} loading={loading} />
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
