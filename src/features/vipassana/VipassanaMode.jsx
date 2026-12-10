import { useState } from 'react'
import Journal from '../journal/Journal'
import { VIPASSANA_START } from '../../data/phases'

const PHRASES = [
  'Begin where you are.',
  'The mind fights. Stay with the breath.',
  'There is nowhere to go.',
  'Notice. Do not judge.',
  'The body is the doorway.',
  'Halfway. Settle in.',
  'Quieter now.',
  'What remains when nothing is added?',
  'Almost.',
  'Carry this with you.',
]

function getVipassanaDay() {
  return Math.min(10, Math.max(1, Math.ceil((new Date() - VIPASSANA_START) / 86400000)))
}

export default function VipassanaMode() {
  const [breathingOn, setBreathingOn] = useState(false)
  const [showExit, setShowExit] = useState(false)
  const day = getVipassanaDay()
  const phrase = PHRASES[day - 1] || PHRASES[0]
  const mono = { fontFamily: 'Courier New, monospace' }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      background: 'linear-gradient(180deg, #DDE4DD 0%, #C8D4C8 50%, #B8C8B8 100%)',
      backdropFilter: 'blur(32px)',
      WebkitBackdropFilter: 'blur(32px)',
      display: 'flex', flexDirection: 'column',
      color: '#3A4A40',
    }}>
      {/* Header */}
      <div style={{
        padding: 'max(env(safe-area-inset-top), 32px) 24px 20px',
        textAlign: 'center',
        borderBottom: '1px solid rgba(58,74,64,0.10)',
        flexShrink: 0,
      }}>
        <div style={{ ...mono, fontSize: 9, letterSpacing: 4, color: '#5A7060', marginBottom: 14 }}>
          WAT CHOM TONG · CHIANG MAI
        </div>
        <div style={{ fontSize: 38, fontWeight: 200, color: '#2A3A30', marginBottom: 6, letterSpacing: '-0.5px' }}>
          Day {day} of 10
        </div>
        <div style={{ ...mono, fontSize: 10, letterSpacing: 4, color: '#6A7B70', marginBottom: 18 }}>
          NOBLE SILENCE
        </div>

        <div style={{ fontSize: 14, color: '#3A4A40', fontStyle: 'italic', fontWeight: 300, marginBottom: 18, lineHeight: 1.55 }}>
          {phrase}
        </div>

        <button
          onClick={() => setBreathingOn(b => !b)}
          style={{
            padding: '6px 16px', borderRadius: 20,
            background: breathingOn ? 'rgba(124,159,136,0.20)' : 'rgba(58,74,64,0.06)',
            border: `1px solid ${breathingOn ? 'rgba(124,159,136,0.45)' : 'rgba(58,74,64,0.12)'}`,
            color: breathingOn ? '#3A6B4A' : '#6A7B70',
            ...mono, fontSize: 9, letterSpacing: 2, cursor: 'pointer',
          }}
        >{breathingOn ? 'STOP' : 'BREATHING'}</button>
      </div>

      {/* Breathing animation */}
      {breathingOn && (
        <div
          style={{
            display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
            flex: 1, cursor: 'pointer', gap: 16,
          }}
          onClick={() => setBreathingOn(false)}
        >
          <div style={{
            width: 100, height: 100, borderRadius: '50%',
            background: 'rgba(124,159,136,0.30)',
            animation: 'breathe 19s ease-in-out infinite',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#3A6B4A', fontSize: 22,
          }}>◎</div>
          <div style={{ ...mono, fontSize: 9, color: '#6A7B70', letterSpacing: 2 }}>
            4 · 7 · 8 &nbsp;·&nbsp; TAP TO STOP
          </div>
        </div>
      )}

      {/* Journal */}
      {!breathingOn && (
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <div style={{ padding: '14px 20px 6px', ...mono, fontSize: 8, letterSpacing: 2, color: '#6A7B70' }}>
            REFLECTIONS
          </div>
          <Journal />
        </div>
      )}

      {/* Footer */}
      <div style={{
        padding: '10px 20px calc(10px + env(safe-area-inset-bottom))',
        borderTop: '1px solid rgba(58,74,64,0.10)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        flexShrink: 0, gap: 8,
      }}>
        <div style={{ ...mono, fontSize: 8, color: '#6A7B70', letterSpacing: 1 }}>
          Wake 4 · Lunch 11 · Sleep 10
        </div>
        <div style={{ ...mono, fontSize: 8, color: '#6A7B70', letterSpacing: 1 }}>
          ☎ +66 93 318 1662
        </div>
      </div>

      {/* Hidden exit (in case of false trigger or testing) */}
      <div
        onClick={() => setShowExit(s => !s)}
        style={{
          position: 'absolute', top: 8, right: 12,
          ...mono, fontSize: 8, color: 'rgba(58,74,64,0.20)',
          letterSpacing: 1, cursor: 'pointer', padding: 6,
        }}
      >
        {showExit ? (
          <a href="?bypass=1" style={{ color: '#5A7060', textDecoration: 'underline' }}>exit silence</a>
        ) : '·'}
      </div>
    </div>
  )
}
