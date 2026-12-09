import { supabase } from '../../services/supabase'

export async function createCategories(idTierlist, categorias) {
  const rows = categorias.map((c, i) => ({ id_tierlist: idTierlist, nombre_categoria: c.nombre, color_categoria: c.color, orden_categoria: i + 1 }))
  const { data, error } = await supabase.from('categorias').insert(rows).select()
  if (error) throw error
  return data.sort((a, b) => a.orden_categoria - b.orden_categoria)
}
