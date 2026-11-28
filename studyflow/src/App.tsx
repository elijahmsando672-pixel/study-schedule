import Onboarding from './components/Onboarding'
import ModalHost from './components/ModalHost'
import Shell from './components/Shell'
import { useStore } from './lib/store'

export default function App() {
  const { state } = useStore()
  return state.onboarded ? (
    <>
      <Shell />
      <ModalHost />
    </>
  ) : (
    <Onboarding />
  )
}
