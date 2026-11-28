import { useState } from "react";
import type { ProjectChange } from "../commands/projectCommands";
import {
  catalogueRecord,
  equipmentConnectionErrors,
  equipmentLinkPhaseLabel,
  isAcCableCore,
  isAcEquipmentTerminal,
  isProtectiveBondTerminal,
  isWireTerminal,
} from "../domain/equipmentConnections";
import { newId } from "../domain/project";
import {
  catalogueBatteryStrings,
  cataloguePvStrings,
} from "../engine/catalogueSeries";
import type {
  CatalogueEquipmentInstance,
  EquipmentTerminalConnection,
  EquipmentTerminalEndpoint,
  Project,
} from "../domain/types";
import { useT } from "../i18n";
import { Field } from "./ui";

export function EquipmentWiring({
  project,
  instance,
  change,
}: {
  project: Project;
  instance: CatalogueEquipmentInstance;
  change: ProjectChange;
}) {
  const t = useT();
  const [targetId, setTargetId] = useState(instance.id);
  const [error, setError] = useState(false);
  const instances = project.catalogueEquipment ?? [];
  const equipmentById = new Map(instances.map((item) => [item.id, item]));
  const model = catalogueRecord(instance);
  const domain = model?.connection;
  const hasCableCore = model?.terminals.some(isAcCableCore);
  const equipment = instances.filter((item) => {
    const candidate = catalogueRecord(item);
    return (
      (candidate?.connection === domain ||
        (hasCableCore && candidate?.terminals.some(isAcEquipmentTerminal)) ||
        (model?.terminals.some(isAcEquipmentTerminal) &&
          candidate?.terminals.some(isAcCableCore)) ||
        (model?.terminals.some(isProtectiveBondTerminal) &&
          candidate?.terminals.some(isProtectiveBondTerminal))) &&
      candidate?.terminals.some(isWireTerminal)
    );
  });
  const target = equipment.find((item) => item.id === targetId) ?? instance;
  const targetModel = catalogueRecord(target);
  const wires = project.equipmentTerminalConnections ?? [];
  const attached = wires.filter(
    ({ from, to }) =>
      from.instanceId === instance.id || to.instanceId === instance.id,
  );
  const strings =
    domain === "dc"
      ? cataloguePvStrings(project).filter(({ units }) =>
          units.some(({ instanceId }) => instanceId === instance.id),
        )
      : [];
  const format = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
  const batteryStrings =
    domain === "dc-storage"
      ? catalogueBatteryStrings(project).filter(({ units }) =>
          units.some(({ instanceId }) => instanceId === instance.id),
        )
      : [];
  const describe = ({
    instanceId,
    unit,
    terminalId,
  }: EquipmentTerminalEndpoint) =>
    `${equipmentById.get(instanceId)?.name ?? instanceId} [${unit}] · ${terminalId}`;

  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const phase = data.get("phase");
          const fromTerminalId = String(data.get("fromTerminal"));
          const toTerminalId = String(data.get("toTerminal"));
          if (
            !phase &&
            (model?.terminals.some(
              (terminal) =>
                terminal.id === fromTerminalId && isAcCableCore(terminal),
            ) ||
              targetModel?.terminals.some(
                (terminal) =>
                  terminal.id === toTerminalId && isAcCableCore(terminal),
              ))
          ) {
            setError(true);
            return;
          }
          const wire: EquipmentTerminalConnection = {
            id: newId("wire"),
            from: {
              instanceId: instance.id,
              unit: Number(data.get("fromUnit")),
              terminalId: fromTerminalId,
            },
            to: {
              instanceId: target.id,
              unit: Number(data.get("toUnit")),
              terminalId: toTerminalId,
            },
            ...(phase === "L1" || phase === "L2" || phase === "L3"
              ? { phase }
              : {}),
          };
          const next = [...wires, wire];
          if (equipmentConnectionErrors(next, instances).length) {
            setError(true);
            return;
          }
          setError(false);
          change((draft) => {
            draft.equipmentTerminalConnections = next;
          });
        }}
      >
        <div className="form-grid">
          {(domain === "ac" || hasCableCore) && (
            <Field label={t("Phase")}>
              <select name="phase" defaultValue="" required={domain === "ac"}>
                <option value="" disabled={domain === "ac"}>
                  {t("Select phase")}
                </option>
                <option>L1</option>
                <option>L2</option>
                <option>L3</option>
                {(hasCableCore ||
                  model?.terminals.some(
                    ({ interface: kind }) => kind === "ac-neutral",
                  )) && <option>N</option>}
              </select>
            </Field>
          )}
          <Field label={t("From unit")}>
            <input
              name="fromUnit"
              type="number"
              min={1}
              max={instance.quantity}
              defaultValue={1}
              required
            />
          </Field>
          <Field label={t("From terminal")}>
            <select name="fromTerminal">
              {model?.terminals.filter(isWireTerminal).map((terminal) => (
                <option key={terminal.id} value={terminal.id}>
                  {terminal.group === "pe" ||
                  terminal.interface.startsWith("cable-") ||
                  model?.function === "single-pole-distribution-block"
                    ? terminal.id
                    : terminal.group}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("Target equipment")}>
            <select
              value={target.id}
              onChange={(event) => {
                setTargetId(event.currentTarget.value);
                setError(false);
              }}
            >
              {equipment.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("To unit")}>
            <input
              key={target.id}
              name="toUnit"
              type="number"
              min={1}
              max={target.quantity}
              defaultValue={1}
              required
            />
          </Field>
          <Field label={t("To terminal")}>
            <select key={target.id} name="toTerminal">
              {targetModel?.terminals.filter(isWireTerminal).map((terminal) => (
                <option key={terminal.id} value={terminal.id}>
                  {terminal.group === "pe" ||
                  terminal.interface.startsWith("cable-") ||
                  targetModel?.function === "single-pole-distribution-block"
                    ? terminal.id
                    : terminal.group}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <button className="button" type="submit">
          {t("Connect")}
        </button>
        {error && (
          <p role="alert">
            {t(
              "Check unit numbers, terminal compatibility, duplicates and phase assignments.",
            )}
          </p>
        )}
      </form>
      {attached.map((wire) => {
        const assignment = equipmentLinkPhaseLabel(wire, equipmentById);
        return (
          <p key={wire.id}>
            {assignment && `${assignment} · `}
            {describe(wire.from)} ↔ {describe(wire.to)}{" "}
            <button
              type="button"
              className="button"
              onClick={() => {
                setError(false);
                change((draft) => {
                  draft.equipmentTerminalConnections =
                    draft.equipmentTerminalConnections?.filter(
                      ({ id }) => id !== wire.id,
                    );
                });
              }}
            >
              {t("Disconnect")}
            </button>
          </p>
        );
      })}
      {strings.length > 0 && (
        <section>
          <h4>{t("PV series string at STC")}</h4>
          <p>
            {t(
              "Uses nameplate values for identical modules in an isolated series chain.",
            )}
          </p>
          {strings.map(
            ({ key, units, vocV, vmpV, impA, iscA, dcNameplateKW }) => (
              <p key={key}>
                {units
                  .map(
                    ({ instanceId, unit }) =>
                      `${equipment.find(({ id }) => id === instanceId)?.name ?? instanceId} [${unit}]`,
                  )
                  .join(" → ")}
                <br />
                Voc {format.format(vocV)} V · Vmp {format.format(vmpV)} V · Imp{" "}
                {format.format(impA)} A · Isc {format.format(iscA)} A · Pmax{" "}
                {format.format(dcNameplateKW)} kW
              </p>
            ),
          )}
        </section>
      )}
      {batteryStrings.length > 0 && (
        <section>
          <h4>{t("Battery series nameplate estimate")}</h4>
          <p>{t("Nominal energy uses rated voltage and C20 capacity.")}</p>
          {batteryStrings.map(
            ({ key, units, nominalV, c20Ah, nominalKWhC20 }) => (
              <p key={key}>
                {units
                  .map(
                    ({ instanceId, unit }) =>
                      `${equipment.find(({ id }) => id === instanceId)?.name ?? instanceId} [${unit}]`,
                  )
                  .join(" → ")}
                <br />
                {format.format(nominalV)} V · {format.format(c20Ah)} Ah C20 ·{" "}
                {format.format(nominalKWhC20)} kWh
              </p>
            ),
          )}
        </section>
      )}
    </>
  );
}
