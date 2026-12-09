export default function ElementCard({ elemento, selected, onSelect, draggable = true }) {
  const url = elemento.assets?.url_archivo
  return (
    <button
      type="button"
      className={`el${selected ? ' selected' : ''}${url ? ' el-img' : ''}`}
      draggable={draggable}
      onDragStart={(e) => { e.dataTransfer.setData('text/plain', elemento.id_elemento); e.dataTransfer.effectAllowed = 'move' }}
      onClick={() => onSelect?.(elemento.id_elemento)}
      aria-pressed={!!selected}
      title={elemento.nombre_archivo}
    >
      {url ? <img src={url} alt={elemento.nombre_archivo} crossOrigin="anonymous" draggable="false" /> : <span>{elemento.nombre_archivo}</span>}
    </button>
  )
}
