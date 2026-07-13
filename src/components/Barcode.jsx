export function Barcode({ code, compact = false }) {
  return (
    <div className={compact ? 'barcode barcode-compact' : 'barcode'} aria-label={`Barcode ${code}`}>
      <span aria-hidden="true" />
      <small>{code}</small>
    </div>
  )
}
