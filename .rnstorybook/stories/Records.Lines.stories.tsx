import { Actions } from "@sincpro/mobile-ui/Actions";
import { Dialog } from "@sincpro/mobile-ui/Dialog";
import { Form } from "@sincpro/mobile-ui/Form";
import { Typography } from "@sincpro/mobile-ui/Typography";
import type { Meta, StoryObj } from "@storybook/react-native";
import { useRef, useState } from "react";
import { View } from "react-native";

const meta: Meta = { title: "Patterns/Records/Lines" };
export default meta;

const teams = [
  { value: 1, label: "Equipo Norte", description: "Cochabamba · Local 2" },
  { value: 2, label: "Equipo Sur", description: "Sucre · Local 1" },
];
const initial = [
  { id: "1", name: "Proyector", count: 1 },
  { id: "2", name: "Micrófono", count: 2 },
  { id: "3", name: "Cable HDMI", count: 2 },
  { id: "4", name: "Trípode", count: 1 },
];
type Line = (typeof initial)[number];

function Kit({ readOnly = false }: { readOnly?: boolean }) {
  const [lines, setLines] = useState(initial);
  const [editing, setEditing] = useState<Line>();
  const [groups, setGroups] = useState(teams);
  const [team, setTeam] = useState<number | null>(1);
  const [inspect, setInspect] = useState(false);
  const [creating, setCreating] = useState<string>();
  const [channels, setChannels] = useState([1, 3]);
  const nextId = useRef(initial.length);
  const current = groups.find((g) => g.value === team);
  const update = (line: Line) =>
    setLines((rows) =>
      rows.some((r) => r.id === line.id)
        ? rows.map((r) => (r.id === line.id ? line : r))
        : [...rows, line],
    );
  return (
    <View className="gap-4">
      <Typography.Text semibold variant="title">
        Reserva de equipo
      </Typography.Text>
      <Form.PickerField
        label="Responsable"
        onChange={setTeam}
        onClear={() => setTeam(null)}
        onCreate={setCreating}
        onOpen={() => setInspect(true)}
        options={groups}
        readOnly={readOnly}
        value={team}
      />
      <Dialog.Sheet
        onClose={() => setInspect(false)}
        title={current?.label}
        visible={inspect}
      >
        <Typography.Text>{current?.description}</Typography.Text>
        <Typography.Text className="text-text-secondary">
          Atención de lunes a viernes
        </Typography.Text>
      </Dialog.Sheet>
      <Dialog.EditValue
        keyboardType="default"
        onClose={() => setCreating(undefined)}
        onConfirm={(text) => {
          if (!text.trim()) throw new Error("Escribe un nombre.");
          const value = groups.length + 1;
          setGroups([...groups, { value, label: text.trim(), description: "Nuevo equipo" }]);
          setTeam(value);
        }}
        title="Nuevo responsable"
        value={creating ?? ""}
        visible={creating !== undefined}
      />
      {!readOnly && (
        <Form.MultiSelect
          bulkActions
          label="Avisar a"
          onChange={setChannels}
          options={[
            { value: 1, label: "Coordinación", description: "Obligatorio", disabled: true },
            { value: 2, label: "Soporte norte" },
            { value: 3, label: "Soporte sur" },
            { value: 4, label: "Producción" },
          ]}
          value={channels}
        />
      )}
      <Form.LineItems
        footer={
          <View className="flex-row justify-between pt-2">
            <Typography.Text semibold>Total de unidades</Typography.Text>
            <Typography.Text semibold>
              {lines.reduce((sum, line) => sum + line.count, 0)}
            </Typography.Text>
          </View>
        }
        getSummary={(line) => ({
          title: line.name,
          value: line.count === 1 ? "1 unidad" : `${line.count} unidades`,
        })}
        items={lines}
        keyExtractor={(line) => line.id}
        onAdd={() => setEditing({ id: String(++nextId.current), name: "", count: 1 })}
        onEdit={setEditing}
        previewCount={2}
        readOnly={readOnly}
        renderControls={(line) => (
          <Form.QuantitySelector
            onChange={(count) => update({ ...line, count })}
            value={line.count}
          />
        )}
        title="Materiales"
      />
      <Dialog.Sheet
        footer={
          <Actions.Button
            disabled={!editing?.name.trim()}
            onPress={() => {
              if (editing) {
                update(editing);
                setEditing(undefined);
              }
            }}
            title="Aplicar"
          />
        }
        onClose={() => setEditing(undefined)}
        title={editing?.name ? "Editar material" : "Agregar material"}
        visible={!!editing}
      >
        {editing && (
          <View className="gap-4">
            <Form.Input
              label="Material"
              onChangeText={(name) => setEditing({ ...editing, name })}
              value={editing.name}
            />
            <Typography.Text semibold>Cantidad</Typography.Text>
            <Form.QuantitySelector
              onChange={(count) => setEditing({ ...editing, count })}
              value={editing.count}
            />
            {lines.some((line) => line.id === editing.id) && (
              <Actions.Button
                onPress={() => {
                  setLines(lines.filter((line) => line.id !== editing.id));
                  setEditing(undefined);
                }}
                title="Quitar de la reserva"
                variant="outlineDanger"
              />
            )}
          </View>
        )}
      </Dialog.Sheet>
    </View>
  );
}

export const Editable: StoryObj = { render: () => <Kit /> };
export const ReadOnly: StoryObj = { render: () => <Kit readOnly /> };
