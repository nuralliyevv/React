import { useState } from 'react'
import Modal from './Modal'

function Toggle({ checked, onChange, label, hint }) {
  return (
    <label className="setting">
      <span className="setting-text">
        <b>{label}</b>
        {hint && <small>{hint}</small>}
      </span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="switch" aria-hidden="true" />
    </label>
  )
}

export default function SettingsModal({ settings, onChange, onReset, onClose }) {
  const [confirming, setConfirming] = useState(false)

  return (
    <Modal title="SETTINGS" onClose={onClose}>
      <Toggle label="Sound" checked={!settings.muted} onChange={(on) => onChange({ muted: !on })} />

      <label className={`setting slider ${settings.muted ? 'disabled' : ''}`}>
        <span className="setting-text">
          <b>Volume</b>
          <small>{Math.round(settings.volume * 100)}%</small>
        </span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={settings.volume}
          disabled={settings.muted}
          onChange={(e) => onChange({ volume: Number(e.target.value) })}
        />
      </label>

      <Toggle label="Screen shake" checked={settings.shake} onChange={(on) => onChange({ shake: on })} />
      <Toggle label="Damage numbers" checked={settings.numbers} onChange={(on) => onChange({ numbers: on })} />

      <div className="danger-zone">
        <h3>RESET</h3>
        {!confirming ? (
          <button className="btn btn-danger" onClick={() => setConfirming(true)}>
            Erase progress
          </button>
        ) : (
          <div className="confirm">
            <p>
              <b>Erase everything?</b> This cannot be undone.
            </p>
            <div className="confirm-actions">
              <button className="btn" onClick={() => setConfirming(false)}>
                Cancel
              </button>
              <button
                className="btn btn-danger solid"
                onClick={() => {
                  onReset()
                  onClose()
                }}
              >
                Erase
              </button>
            </div>
          </div>
        )}
      </div>

    </Modal>
  )
}
