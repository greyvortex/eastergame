import { createContext, useContext, useState } from 'react'
import { assets } from '../config/assets'

const EggContext = createContext(null)

export function EggTracker({ children }) {
  const [foundEggs, setFoundEggs] = useState(() => {
    try { return JSON.parse(localStorage.getItem('winter-eggs') || '[]') } catch { return [] }
  })
  const [pendingEgg, setPendingEgg] = useState(null)

  const collectEgg = id => {
    setFoundEggs(current => {
      if (current.includes(id)) return current
      const next = [...current, id]
      localStorage.setItem('winter-eggs', JSON.stringify(next))
      return next
    })
  }

  return (
    <EggContext.Provider value={{ foundEggs, collectEgg }}>
      <div className="egg-tray" aria-label={`${foundEggs.length} eggs collected`}>
        {foundEggs.map((id, index) => (
          <button key={id} onClick={() => setPendingEgg(id)} aria-label={`Open collected egg ${index + 1}`}>
            <img src={assets.eggs[index % assets.eggs.length]} alt="" />
          </button>
        ))}
      </div>
      {pendingEgg && (
        <div className="egg-confirm-backdrop" role="dialog" aria-modal="true">
          <section className="egg-confirm">
            <h2>Continue with this egg?</h2>
            <p>Return to the page associated with this egg?</p>
            <div>
              <button onClick={() => setPendingEgg(null)}>Cancel</button>
              <button onClick={() => {
                const route = pendingEgg === 'winter-page-1'
                  ? 'scene'
                  : pendingEgg === 'winter-page-2'
                    ? 'cards'
                    : 'reaction'
                window.dispatchEvent(new CustomEvent('egg-navigate', { detail: route }))
                setPendingEgg(null)
              }}>Continue</button>
            </div>
          </section>
        </div>
      )}
      {children}
    </EggContext.Provider>
  )
}

export function useEggTracker() {
  const context = useContext(EggContext)
  if (!context) throw new Error('useEggTracker must be used inside EggTracker')
  return context
}
