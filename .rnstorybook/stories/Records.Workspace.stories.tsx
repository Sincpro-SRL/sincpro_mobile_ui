import { Dialog } from "@sincpro/mobile-ui/Dialog";
import {
  type AttachmentFile,
  type AttachmentTransfer,
  Display,
} from "@sincpro/mobile-ui/Display";
import { ToastProvider, useToast } from "@sincpro/mobile-ui/Feedback";
import { Form } from "@sincpro/mobile-ui/Form";
import { Navigation } from "@sincpro/mobile-ui/Navigation";
import { Typography } from "@sincpro/mobile-ui/Typography";
import FormViewV2 from "@sincpro/mobile-ui/views/FormViewV2";
import type { Meta, StoryObj } from "@storybook/react-native";
import { useRef, useState } from "react";
import { Keyboard, type TextInputInstance, View } from "react-native";

import { FIXTURES, useFixtureUri } from "../fixtures/documents";

const meta: Meta = { title: "Patterns/Records/Workspace" };
export default meta;

const sampleFiles: AttachmentFile[] = [
  {
    id: "report",
    name: "Informe de visita.pdf",
    size: 187392,
    mimeType: "application/pdf",
    detail: "María Rojas",
  },
  { id: "receipt", name: "Comprobante de entrega.png", size: 204800, mimeType: "image/png" },
  { id: "notes", name: "Notas de campo.pdf", size: 46080, mimeType: "application/pdf" },
];

function Files() {
  const toast = useToast();
  const report = useFixtureUri(FIXTURES.reportPdf);
  const receipt = useFixtureUri(FIXTURES.receiptPng);
  const [files, setFiles] = useState(sampleFiles);
  const [transfers, setTransfers] = useState<Record<string, AttachmentTransfer | undefined>>({
    receipt: { status: "uploading", progress: 0.64 },
    notes: {
      status: "failed",
      operation: "upload",
      message: "Sin conexión. El archivo sigue en el dispositivo.",
    },
  });
  const [opened, setOpened] = useState<AttachmentFile>();
  const serial = useRef(0);
  const remove = (file: AttachmentFile) => {
    const index = files.indexOf(file);
    setFiles((list) => list.filter((item) => item !== file));
    if (transfers[file.id]) return;
    toast.info("Adjunto quitado", {
      action: {
        label: "Deshacer",
        onPress: () => {
          setFiles((list) => [...list.slice(0, index), file, ...list.slice(index)]);
        },
      },
    });
  };
  const source = opened?.id === "receipt" ? receipt : report;
  return (
    <>
      <Display.Attachments
        files={files}
        getTransfer={(file) => transfers[file.id]}
        onAdd={() => {
          const number = ++serial.current;
          setFiles((list) => [
            ...list,
            {
              id: `extra-${number}`,
              name: `Anexo ${number}.pdf`,
              mimeType: "application/pdf",
            },
          ]);
        }}
        onCancel={remove}
        onOpen={setOpened}
        onRemove={remove}
        onRetry={(file) => {
          setTransfers((map) => ({ ...map, [file.id]: { status: "uploading" } }));
          setTimeout(() => setTransfers((map) => ({ ...map, [file.id]: undefined })), 1400);
        }}
        renderThumbnail={(file) =>
          file.id === "receipt" && receipt ? (
            <Display.Image height={40} radius={8} source={{ uri: receipt }} width={40} />
          ) : (
            <Display.Attachments.Thumbnail file={file} />
          )
        }
      />
      <Display.DocumentViewer
        mode="paged"
        onClose={() => setOpened(undefined)}
        source={source ? { uri: source } : null}
        title={opened?.name}
        visible={!!opened}
      />
    </>
  );
}

const initial = [
  { name: "Taller Norte", email: "hola@norte.example", reference: "CL-014" },
  { name: "Estudio Sur", email: "contacto@sur.example", reference: "CL-015" },
  { name: "Casa del Valle", email: "correo@valle.example", reference: "CL-016" },
];

function Editor({ invalid }: { invalid: boolean }) {
  const toast = useToast();
  const [records, setRecords] = useState(initial);
  const [position, setPosition] = useState(2);
  const current = records[position - 1];
  const [draft, setDraft] = useState(invalid ? { ...current, email: "contacto" } : current);
  const [saving, setSaving] = useState(false);
  const [destination, setDestination] = useState<number>();
  const pendingPosition = useRef<number | undefined>(undefined);
  const move = (next: number) => {
    setPosition(next);
    setDraft(records[next - 1]);
  };
  const name = useRef<TextInputInstance>(null);
  const email = useRef<TextInputInstance>(null);
  const dirty = draft.email !== current.email || draft.name !== current.name;
  const nameError = !draft.name.trim() ? "Escribe un nombre." : undefined;
  const emailError = !draft.email.includes("@") ? "Incluye @ en el correo." : undefined;
  const sections = [
    {
      id: "main",
      title: "Datos generales",
      hint: "Nombre y documentos",
      errors: nameError ? [{ id: "name", label: "Nombre", message: nameError }] : [],
    },
    {
      id: "contact",
      title: "Contacto",
      hint: "Correo electrónico",
      errors: emailError
        ? [{ id: "email", label: "Correo electrónico", message: emailError }]
        : [],
    },
  ];
  const save = async () => {
    Keyboard.dismiss();
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1100));
    setRecords((list) => list.map((item) => (item === current ? draft : item)));
    setSaving(false);
    toast.success("Cambios guardados");
  };
  return (
    <FormViewV2.Root
      description={current.reference}
      item={current}
      name={current.name}
      withContainer={false}
    >
      <Form.Sections.Root
        key={current.reference}
        onFocusError={(id) => (id === "email" ? email : name).current?.focus()}
        sections={sections}
      >
        <FormViewV2.Header
          actions={
            <Navigation.Pager
              disabled={saving}
              onChange={(next) => {
                Keyboard.dismiss();
                if (dirty) setDestination(next);
                else move(next);
              }}
              position={position}
              total={records.length}
            />
          }
        >
          <Form.Sections.Index />
        </FormViewV2.Header>
        <Dialog.ActionSheet
          actions={[
            {
              label: "Guardar y continuar",
              disabled: !!(nameError || emailError),
              onPress: async () => {
                await save();
                pendingPosition.current = destination;
              },
            },
            {
              label: "Descartar y continuar",
              destructive: true,
              onPress: () => {
                pendingPosition.current = destination;
              },
            },
          ]}
          cancelLabel="Seguir editando"
          message={
            nameError || emailError
              ? "Corrige los errores antes de guardar o descarta los cambios para continuar."
              : "¿Qué quieres hacer antes de cambiar de registro?"
          }
          onClose={() => setDestination(undefined)}
          onClosed={() => {
            const target = pendingPosition.current;
            pendingPosition.current = undefined;
            if (target !== undefined) move(target);
          }}
          title="Cambios sin guardar"
          visible={destination !== undefined}
        />
        <FormViewV2.Content withMargin>
          <View className="pt-4 gap-3">
            <Form.Sections.Summary />
            <Form.Sections.Panel className="gap-3" id="main">
              <Form.Input
                editable={!saving}
                error={nameError}
                label="Nombre"
                onChangeText={(text) => setDraft({ ...draft, name: text })}
                ref={name}
                value={draft.name}
              />
              <Files />
            </Form.Sections.Panel>
            <Form.Sections.Panel id="contact">
              <Form.Input
                autoCapitalize="none"
                editable={!saving}
                error={emailError}
                keyboardType="email-address"
                label="Correo electrónico"
                onChangeText={(text) => setDraft({ ...draft, email: text })}
                ref={email}
                value={draft.email}
              />
            </Form.Sections.Panel>
          </View>
        </FormViewV2.Content>
        {dirty ? (
          <FormViewV2.Footer>
            <Form.DirtyActions
              blocked={
                nameError || emailError
                  ? "Corrige los campos marcados para guardar."
                  : undefined
              }
              onDiscard={() => {
                Keyboard.dismiss();
                setDraft(current);
              }}
              onSave={save}
              saving={saving}
            />
          </FormViewV2.Footer>
        ) : null}
      </Form.Sections.Root>
    </FormViewV2.Root>
  );
}

const screen = { layout: "fullscreen", ownsTopInset: true, ownsScroll: true };
export const Record: StoryObj = {
  parameters: screen,
  render: () => (
    <ToastProvider>
      <Editor invalid={false} />
    </ToastProvider>
  ),
};
export const Review: StoryObj = {
  parameters: screen,
  render: () => (
    <ToastProvider>
      <Editor invalid />
    </ToastProvider>
  ),
};
export const ReadOnly: StoryObj = {
  render: () => (
    <View className="gap-4">
      <Typography.Text>Adjuntos de consulta</Typography.Text>
      <Display.Attachments files={sampleFiles} previewCount={2} readOnly />
      <Display.Attachments emptyLabel="Aún no se adjuntaron documentos." files={[]} />
    </View>
  ),
};
