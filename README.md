# DL CITAS PRO · Tu agenda llena, sin inasistencias

App de **DL COMPANY -TECHNOLOGY-** para consultorios y negocios que atienden con cita: odontología, fisioterapia, medicina, psicología, nutrición, estética/spa, uñas, peluquería/barbería, veterinaria y otros.

- **Bienvenida:** se elige el tipo de negocio y la app crea servicios de ejemplo (duración, precio y cada cuánto vuelve el paciente). Según el tipo habla de *pacientes* o *clientes*.
- **Inicio:** citas de hoy, quién sigue, por recordar, facturado del mes, botones rápidos (Nueva cita, Nuevo paciente, Enviar horarios libres) y "Oportunidades de hoy" (controles, cumpleaños, pagos pendientes).
- **Agenda:** semana, día en bloques según el horario (con almuerzo), toca un espacio libre para agendar. Varios profesionales con agenda propia (PRO). Avisa si una cita se cruza.
- **Cita:** paciente (o crearlo ahí mismo), servicio, profesional, fecha y solo las horas libres para la duración del servicio. Al guardar, confirmación por WhatsApp con fecha, hora y dirección. Estados: por confirmar, confirmada, atendida, no asistió, cancelada. Reprogramar y reagendar.
- **Atender:** valor cobrado, forma de pago (efectivo, Nequi, Bre-B, tarjeta, transferencia o queda debiendo), nota de atención y próximo control.
- **Pacientes:** ficha con celular, documento, edad, acudiente, alergias (alerta roja en todas partes), historial de atención, citas, pagado, faltas. Filtros: con cita, control, han faltado, deben, cumplen este mes.
- **Recordar:** citas de mañana, hoy sin confirmar, controles por agendar (con horarios libres en el mensaje), reagendar a quienes faltaron o cancelaron, pagos pendientes y cumpleaños. Todos los mensajes se pueden editar antes de enviar.
- **Reportes:** facturado, citas, atendidas, % de inasistencia y plata que se dejó de facturar, servicios más pedidos, por profesional, formas de pago, 6 meses (PRO) y pacientes más fieles.
- **Más:** negocio (nombre, dirección, teléfono, tipo), horario de atención, servicios, profesionales, datos de pago, aviso diario de citas, copia en la nube (PRO), copia en archivo, exportar a Excel (CSV), soporte.
- **Planes:** Gratis (hasta 30 pacientes, 1 profesional, mensajes con "Agendado con DL CITAS PRO") y PRO, **suscripción mensual** de $20.000 COP / US$7 al mes: ilimitado, hasta 10 profesionales, nube, reportes de 6 meses, sin publicidad, hasta 3 celulares.
- **Suscripción con códigos:** cada código trae 1 mes (o los meses que se elijan al generarlo) contados desde que se activa. Para renovar, en el panel se toca **➕ 1 mes** en el código del cliente: se suma al mismo código y la app se actualiza sola. Al vencer hay 3 días de gracia; después la app vuelve a Gratis sin borrar datos y avisa para renovar.
- **Guía** que se activa sola, con voz, y botón 🧭 Guía siempre visible en el encabezado. **ARIA** atiende los botones de WhatsApp (`DL_CHAT_APP='citas'`).
- Funciona sin internet e instalable (PWA). Sin cuenta ni correo.

## Nube (Supabase, proyecto de DL COMANDA PRO)
Tablas `citas_codigos`, `citas_fallos` y `citas_respaldos` (RLS activo, solo por funciones):
- Códigos PRO (columnas `meses` y `vence`): `citas_canjear`, `citas_verificar`, `citas_estado`, `citas_generar(p_meses)`, `citas_renovar`, `citas_codigos_lista`, `citas_nota`, `citas_liberar`, `citas_desactivar`.
- Copia en la nube: `citas_respaldo_guardar` y `citas_respaldo_leer`.
- Panel: `citas_admin_resumen`, `citas_admin_pro`. Visitas: `anotar_visita` / `visitas_resumen` con `p_app = 'citas'`. Pago con tarjeta: `pago_tarjeta_registrar` acepta `citas`.

## Panel de administrador
`?admin` al final del enlace, 5 toques al logo, o **Más → 🛠️ Panel de administrador**. Ingreso con la cuenta súper administradora de DL COMPANY (la de DL COMANDA PRO); el correo se recuerda en el celular después del primer ingreso.

## Pago internacional (Dodo Payments)
Suscripción mensual "DL CITAS PRO · Plan PRO mensual" (US$7/mes), producto `pdt_0NtTAg7GPhzWOZi0Qbq9y`, en `CFG.DODO_LINK`.
- El botón abre el enlace con `metadata_app=DL_CITAS`, una referencia secreta del celular y el país.
- La función `dl-finanzas-pagos` recibe `subscription.active` / `subscription.renewed` y llama a `citas_dodo_sub`: el primer cobro crea el código (con `sub` = id de la suscripción y `vence` = próxima fecha de cobro) y la app lo recoge sola con `pago_tarjeta_codigo`; cada renovación mueve `vence` del mismo código.
- `citas_estado` devuelve `auto: true` para estos códigos: la app muestra "se renueva solo con tu tarjeta" y no pide renovar por WhatsApp.

## Publicar cambios
Sube la versión de `CACHE` en `sw.js` cada vez que cambies la app.
