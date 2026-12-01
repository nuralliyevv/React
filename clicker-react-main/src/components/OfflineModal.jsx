import Modal from './Modal'
import { CoinIcon, PixelIcon } from './Icons'
import { fmt, fmtTime, fmtInt } from '../game/format'

export default function OfflineModal({ report, onClose }) {
  return (
    <Modal title="WELCOME BACK" onClose={onClose}>
      <p className="offline-lead">
        Away for <b>{fmtTime(report.ms)}</b>. Your familiar kept fighting.
      </p>
      <div className="offline-grid">
        <div>
          <PixelIcon name="skull" scale={3} />
          <b>{fmtInt(report.kills)}</b>
          <small>bosses</small>
        </div>
        <div>
          <CoinIcon scale={4} />
          <b>+{fmt(report.coins)}</b>
          <small>coins</small>
        </div>
        <div>
          <PixelIcon name="star" scale={3} />
          <b>+{fmt(report.xp)}</b>
          <small>XP</small>
        </div>
      </div>
      <button className="btn btn-gold wide" onClick={onClose} autoFocus>
        COLLECT
      </button>
    </Modal>
  )
}
