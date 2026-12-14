// Общая обвязка виртуальных устройств модулей wb-blockly.
// Устанавливается в /etc/wb-rules-modules/wb-blockly/vdev.js,
// подключается из модулей: var vdev = require("wb-blockly/vdev");
// Код намеренно на ECMAScript 5 — так же, как остальные правила wb-rules.

exports.apiVersion = 1;

function findControl(deviceId, cellId) {
  if (typeof getControl !== "function") {
    return null;
  }
  try {
    return getControl(deviceId + "/" + cellId);
  } catch (error) {
    return null;
  }
}

function syncReadonly(control, spec) {
  if (typeof spec.readonly !== "boolean") {
    return;
  }
  if (typeof control.getReadonly !== "function") {
    return;
  }
  if (typeof control.setReadonly !== "function") {
    return;
  }
  try {
    if (!!control.getReadonly() !== spec.readonly) {
      control.setReadonly(spec.readonly);
    }
  } catch (error) {
    // старые версии wb-rules могут не уметь менять readonly на лету
  }
}

// Создаёт устройство с описанными ячейками, а у существующего добавляет
// недостающие ячейки и приводит readonly к схеме.
// readonly запрещает менять ячейку снаружи (MQTT, веб-интерфейс),
// самому модулю wb-rules писать в неё через dev[...] это не мешает.
exports.ensure = function (deviceId, title, cells) {
  var device = getDevice(deviceId);
  if (!device) {
    defineVirtualDevice(deviceId, { title: title, cells: cells });
    return;
  }

  for (var cellId in cells) {
    if (!cells.hasOwnProperty(cellId)) {
      continue;
    }

    var spec = cells[cellId];
    var control = findControl(deviceId, cellId);
    if (!control) {
      if (typeof device.addControl === "function") {
        device.addControl(cellId, spec);
      }
      continue;
    }
    syncReadonly(control, spec);
  }
};
