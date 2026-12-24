# Patrones para pantallas móviles

La comparación parte de los componentes de `sincpro_web_ui/src` y de su equivalente en
`sincpro_mobile_ui`. El objetivo es conservar la tarea que la persona puede completar.
La app decide rutas y permisos. El DS recibe datos, acciones y estados de presentación.

| Tarea | Referencia web | API móvil | Alcance |
| --- | --- | --- | --- |
| Editar una ficha | record/RecordHeader, DirtyActions | Form.Sections, Form.DirtyActions, Navigation.Pager | Bloqueo durante el guardado y resumen de errores. El host decide cuándo abandonar un borrador. |
| Gestionar adjuntos | attachments/Attachments, FileList, FileThumb | Display.Attachments | Estado y acciones por archivo, consulta y vista previa. |
| Buscar y elegir | primitives/choice/ComboBox | Form.Select, PickerField, MultiSelect | Elección directa, búsqueda remota con reintento o varias opciones locales con confirmación. |
| Consultar una relación | primitives/value/Relation y choice/Picker | Form.PickerField | Buscar, consultar, quitar o solicitar una creación. |
| Editar una colección | components/lines/LineItems | Form.LineItems | Resumen, controles por línea y búsqueda en la colección completa. |
| Esperar datos | record/RecordSkeleton | Feedback.SkeletonLayout | Siluetas de lista, ficha y formulario con un pulso compartido. |
| Recuperarse de un error | record/RecordNotices | Feedback.Banner, useToast | Avisos con varias acciones. Los errores que impiden continuar se mantienen junto al campo. |
| Leer un PDF | preview/PdfPreview | Display.DocumentPreview, Display.DocumentViewer | Desplazamiento continuo o por página con zoom. Requiere un renderer de la app. |
| Ver un video | chat/VideoClip | Display.MediaEmbed, Media/Video | Portada para enlaces externos y reproducción nativa bajo demanda para archivos. |
| Grabar y escuchar | chat/VoiceRecorder, VoiceNote | Media/Audio.Root | Controles para grabar, pausar, descartar y escuchar. El host controla el motor, el archivo y los permisos. |

## Elegir y guardar

Usa `Select` para pocas opciones y `PickerField` para búsquedas locales o remotas.
Ambos aceptan `description` y `disabled` en cada opción. Explica en la segunda línea
por qué una opción está bloqueada. Ante un fallo remoto, Reintentar conserva la búsqueda.

```tsx
<Form.MultiSelect
  label="Canales"
  options={channels}
  value={selectedIds}
  onChange={async (ids) => {
    await saveChannels(ids);
    setSelectedIds(ids);
  }}
/>
```

Cada valor debe ser único y estable. Buscar conserva las marcas, cerrar descarta
el borrador y Aplicar entrega todos los valores, incluidos los bloqueados que ya
estaban seleccionados. Si la promesa rechaza, la hoja mantiene el borrador y el
error. Usa mensajes aptos para mostrar. Para guardar toda la ficha al final, pasa
el setter del borrador a `onChange` y controla `loading` y `disabled` de
`AppBar.Action` desde el estado del formulario.

Durante la primera carga, usa `<Feedback.SkeletonLayout variant="form" rows={4} />`.
Las variantes `list` y `record` cubren filas y fichas. Se muestran de 1 a 12 filas.
Durante una actualización conserva los datos legibles y el foco.

## Audio controlado

```tsx
import { Audio } from "@sincpro/mobile-ui/Media";

<Audio.Root
  mode="recording"
  status={status}
  elapsed={seconds}
  busy={pending}
  onStart={requestAccessAndRecord}
  onStop={keepDraft}
  onDiscard={discard}
  pause={{ onPause: pause, onResume: resume }}
/>
```

El estado es `idle`, `recording` o `paused`. Omite `pause` si el dispositivo
carece de esa capacidad. Si se deniega el acceso, mantén `idle` y muestra
un Banner con la acción de recuperación del host. Al detener, permite revisar
el borrador antes de enviarlo. Una pista de música y una nota de voz usan
los mismos controles de reproducción. Los tiempos se expresan en segundos.

```tsx
<Audio.Root mode="playback" elapsed={position} duration={duration}
  playing={playing} onPlay={play} onPause={pause} onSeek={seek}>
  <Audio.Toggle />
  <View className="flex-1"><Audio.Seek /></View>
  <Audio.Time />
</Audio.Root>
```

Sin hijos, Root compone los controles predeterminados. También expone
`Audio.Stop` y `Audio.Discard` para grabación. El host resuelve interrupciones,
libera recursos y evita la reproducción simultánea. El ejemplo de Storybook
simula los estados sin usar micrófono ni reproducir audio.

## Video y documentos

Instala `expo-video` con `npx expo install expo-video` y recompila el host si usa video.
El reproductor entra por un subpath independiente. Los controles de audio y el
catálogo general se pueden importar sin cargarlo.

```tsx
import { Video } from "@sincpro/mobile-ui/Media/Video";

<Video source={uri} poster={cover} title="Recorrido" aspectRatio={16 / 9} />
```

Usa una URI de video directa o el identificador numérico de un recurso local.
La portada inicia el reproductor al tocarla. Una nueva fuente vuelve a esperar
la acción del usuario. Para enlaces a páginas externas usa `Display.MediaEmbed`
con un callback.

En `Display.DocumentViewer`, `mode="paged"` monta una imagen a la vez. El modo
predeterminado es `continuous`. El adaptador sigue generando todas las páginas.
Para documentos grandes queda pendiente un contrato de renderizado por rango.

## Relaciones y selección por lote

```tsx
<Form.PickerField
  label="Responsable"
  value={selected?.id ?? null}
  selectedLabel={selected?.name}
  selectedDescription={selected?.detail}
  search={findOptions}
  onChange={(id, option) => select(id, option)}
  onOpen={inspect}
  onClear={clear}
  onCreate={requestCreation}
  readOnly={isReading}
/>
```

El toque sobre el valor abre la búsqueda. La flecha consulta el registro por su
identificador aunque la opción ya no esté en los resultados. `readOnly` conserva
la consulta y `disabled` bloquea todas las acciones. Omite `onClear` para impedir
quitar la relación. `onCreate` recibe la consulta sin espacios exteriores al cerrar
la hoja. La acción espera a que la búsqueda termine con éxito y se oculta ante una
etiqueta equivalente. El consumidor valida permisos y duplicados, abre su editor
y actualiza el valor si la creación se completa.

En un conjunto local de opciones, activa `bulkActions` en `Form.MultiSelect` para
revisar las elegidas y marcar o desmarcar los resultados editables de la búsqueda.
El cambio queda en el borrador hasta pulsar Aplicar. Incluye en `options` todas
las opciones para que la revisión pueda mostrar sus etiquetas.

## Líneas de un formulario

```tsx
<Form.LineItems
  title="Materiales"
  items={lines}
  keyExtractor={(line) => line.id}
  getSummary={(line) => ({
    title: line.name,
    detail: line.reference,
    value: formatCount(line.count),
    error: errors.get(line.id),
  })}
  onAdd={startNew}
  onEdit={startEditing}
  renderControls={(line) => (
    <Form.QuantitySelector
      value={line.count}
      onChange={(count) => changeCount(line, count)}
    />
  )}
  footer={totals}
/>
```

Usa claves estables incluso en líneas recién agregadas. `previewCount` limita la
vista previa a tres por defecto. Ver todas indica si hay errores ocultos y abre
una lista virtualizada con búsqueda por título, detalle, valor y error. Para
editar desde la hoja se vuelve a resolver la clave tras el cierre. Si la línea
desapareció, se cancela la solicitud. El callback recibe el objeto original.

Reserva `renderControls` para ajustes rápidos controlados desde fuera de la fila.
Para editar varios campos, abre el editor con `onEdit`. Conserva su borrador
hasta aplicar o cancelar. `readOnly` mantiene la consulta y oculta los controles.
Usa `Form.LineItems.Row` por separado si ya tienes una lista. El consumidor
decide cómo agregar, quitar, validar y calcular totales para la colección completa.
Ver el ejemplo en `Patterns/Records/Lines`.

## Cambiar de registro con un borrador

En `Patterns/Records/Workspace`, el ejemplo conserva la posición solicitada por
`Navigation.Pager` mientras `Dialog.ActionSheet` ofrece guardar, descartar o seguir
editando. Solo una decisión completada deja un destino pendiente. `onClose`
solicita el cierre y `onClosed` permite cambiar de registro tras la animación.
Si el guardado falla, la hoja muestra el error y conserva el borrador. Cerrar la
hoja o seguir editando mantiene la posición. El host implementa la misma política
para sus rutas, gestos y botón Atrás. El DS desconoce el destino y la persistencia.

## Fichas con varias secciones

La historia [Patterns/Records/Workspace](../.rnstorybook/stories/Records.Workspace.stories.tsx)
combina estos componentes. En web, FormIndex aprovecha una columna lateral.
En móvil, el título de la sección activa abre una hoja que muestra el estado de
cada sección. El índice queda en el encabezado mientras el cuerpo se desplaza.

```tsx
<FormViewV2.Root item={record} name={record.name}>
  <Form.Sections.Root
    key={record.id}
    sections={sections}
    onFocusError={(id) => inputs[id]?.current?.focus()}
  >
    <FormViewV2.Header
      actions={
        <Navigation.Pager
          position={position}
          total={total}
          onChange={requestRecord}
          disabled={dirty || saving}
          loading={loadingRecord}
        />
      }
    >
      <Form.Sections.Index />
    </FormViewV2.Header>
    <FormViewV2.Content withMargin>
      <Form.Sections.Summary />
      <Form.Sections.Panel id="general">{generalFields}</Form.Sections.Panel>
      <Form.Sections.Panel id="contact">{contactFields}</Form.Sections.Panel>
    </FormViewV2.Content>
    {dirty && (
      <FormViewV2.Footer>
        <Form.DirtyActions
          onDiscard={resetDraft}
          onSave={saveDraft}
          saving={saving}
          blocked={validationMessage}
          error={saveError}
        />
      </FormViewV2.Footer>
    )}
  </Form.Sections.Root>
</FormViewV2.Root>
```

- Cada entrada de `sections` tiene `id`, `title` y, opcionalmente, `hint`, `status` y
  `errors`. Los errores siguen el contrato de `Form.ErrorSummary`. Usa identificadores
  de campo únicos en todo el formulario. El orden del arreglo decide el primer error.
- Un panel oculto conserva su estado local y queda fuera de la navegación por teclado
  y del lector de pantalla. Sus efectos siguen activos. Si eliminas su entrada de
  `sections`, se desmonta. Cuando queda una sola sección se oculta el índice.
- `defaultValue` indica la sección inicial y `onChange` comunica los cambios solicitados.
  Para personalizar el índice, importa `useFormSections` de `@sincpro/mobile-ui/Form`.
  Dentro de Root devuelve `current`, `sections`, `errors`, `goTo(sectionId)` y
  `focusError(fieldId)`. La app resuelve el foco mediante `onFocusError`.
- En la barra inferior, `blocked` explica por qué Guardar está deshabilitado.
  `error` permite reintentar. Durante `saving` se bloquean ambas acciones. El host
  conserva el borrador y confirma el éxito antes de retirar el pie de edición.
- `Pager` usa posiciones de 1 a `total`. Envía la posición solicitada y espera a que
  el host actualice la ficha. Los extremos quedan visibles y deshabilitados. Con
  cero resultados se oculta. El host protege también el gesto y el botón Atrás.
  El visor de PDF reutiliza este control con etiquetas de página.

## Adjuntos y transferencias

```tsx
<Display.Attachments
  files={files}
  getTransfer={(file) => transfers.get(file.id)}
  onAdd={pickFiles}
  onOpen={preview}
  onDownload={download}
  onCancel={cancelTransfer}
  onRetry={retryTransfer}
  onRemove={removeWithUndo}
/>
```

Cada archivo necesita `id` estable y `name`. Admite `size` en bytes, `mimeType`,
`thumbnailUri` y `detail` para autor, fecha u otros datos. Los callbacks reciben la
instancia original. La aplicación elige, valida, transfiere y guarda los archivos.
Actualiza el mapa de transferencias de forma inmutable para reflejar el progreso.

| Resultado de getTransfer | Comportamiento |
| --- | --- |
| `undefined` | Listo para abrir o descargar |
| `{ status: "uploading", progress: 0.64 }` | Subida al 64 % con opción de cancelar |
| `{ status: "downloading" }` | Descarga con progreso indeterminado |
| `{ status: "failed", operation: "upload", message }` | Error junto al archivo con opción de reintentar |

Para una descarga fallida usa `operation: "download"`. Solo aparecen las acciones
que tienen callback. `readOnly` permite consulta y descarga. `maxFiles` limita el
botón Agregar. El host comprueba el número de archivos que devuelve el selector.

La vista inicial muestra tres archivos. `previewCount` permite ajustar la cantidad.
Si hay más, Ver todos abre una FlashList en una hoja. Los errores fuera de la vista
inicial se indican en ese botón. Al abrir un archivo desde la hoja, el DS espera al
cierre antes de emitir `onOpen`. Para una sola fila usa `Display.Attachments.Row`
con `file` y `transfer`. `renderThumbnail` permite usar una miniatura propia o
delegar en `Display.Attachments.Thumbnail`.

## Integración pendiente

La app decide cómo gestionar archivos y permisos, proteger los cambios sin guardar
y cargar otro registro. Queda por conectar la captura y reproducción reales de
audio y verificar la recuperación tras interrupciones en dispositivos físicos.
Antes de integrar en `sincpro_mobile`, verificar la versión publicada en npm.

## Evidencia visual

Storybook en emulador Android API 36, historia Components/Patterns/Overview.
Se abrió la [hoja de selección](./evidence/android-multiselect.png), se marcó
un segundo canal y se comprobó el [resultado al aplicar](./evidence/android-patterns.png).
La grabación mostrada es un estado simulado.

En Patterns/Records/Workspace se probaron la [ficha con adjuntos](./evidence/android-record-attachments.png),
el [visor de PDF](./evidence/android-attachment-viewer.png), el [índice](./evidence/android-form-index.png),
el [foco sobre un error](./evidence/android-form-focus.png) y el [pie de edición con teclado](./evidence/android-form-dirty.png).
Los archivos son de ejemplo y las transferencias y el guardado son simulados.
