-- Candado (RLS) para 5 tablas que estaban sin él (aviso de seguridad de Supabase, 28 nov 2026):
-- colchon_movimientos, viajes, viajes_items, prestamos y prestamos_pagos.
-- Sin candado, cualquiera con la dirección del proyecto podía leer, cambiar o borrar esos datos.
-- Con este cambio, cada usuario ve y cambia SOLO sus filas (las de su usuario_id), igual que en gastos o ingresos.
-- La app ya guarda usuario_id en todas ellas, así que sigue funcionando igual.
-- No borra datos. Se puede ejecutar más de una vez. Se ejecuta en el SQL Editor del proyecto «Mifinanzas».
-- (usuario_id::text se compara como texto para que valga tanto si la columna es uuid como si es texto.)

do $$
declare t text;
begin
  foreach t in array array['colchon_movimientos', 'viajes', 'viajes_items', 'prestamos', 'prestamos_pagos'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "solo lo mio" on public.%I', t);
    execute format(
      'create policy "solo lo mio" on public.%I for all to authenticated '
      'using (usuario_id::text = (select auth.uid())::text) with check (usuario_id::text = (select auth.uid())::text)', t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
end $$;
