import DateTimePicker, {
  DateTimePickerAndroid,
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SERVICIOS } from '../datos';
import {
  fechaBonita,
  fechaDesdeTexto,
  horaBonita,
  HORARIOS_DISPONIBLES,
  textoFecha,
} from '../fechas';
import type { Formulario } from '../types';

const BANCOS = [
  'Banco Pichincha',
  'Banco Guayaquil',
  'Banco del Pacífico',
  'Produbanco',
  'Banco Internacional',
  'Banco Bolivariano',
  'Banco del Austro',
  'BanEcuador',
];

type Props = {
  styles: Record<string, any>;
  formulario: Formulario;
  minimo: string;
  guardando: boolean;
  resumen: string;
  horasOcupadas: string[];
  horasPasadas: string[];
  disponibilidadCargada: boolean;
  cargandoDisponibilidad: boolean;
  errorDisponibilidad: string;
  mostrarServicios: boolean;
  mostrarFecha: boolean;
  mostrarHora: boolean;
  onCambiar: (campo: keyof Formulario, valor: string) => void;
  onMostrarServicios: (visible: boolean) => void;
  onMostrarFecha: (visible: boolean) => void;
  onMostrarHora: (visible: boolean) => void;
  onActualizarDisponibilidad: () => void;
  onEnviar: () => void;
};

export function ReservarScreen({
  styles,
  formulario,
  minimo,
  guardando,
  resumen,
  horasOcupadas,
  horasPasadas,
  disponibilidadCargada,
  cargandoDisponibilidad,
  errorDisponibilidad,
  mostrarServicios,
  mostrarFecha,
  mostrarHora,
  onCambiar,
  onMostrarServicios,
  onMostrarFecha,
  onMostrarHora,
  onActualizarDisponibilidad,
  onEnviar,
}: Props) {
  const [mostrarBancos, setMostrarBancos] = useState(false);

  const abrirFecha = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: fechaDesdeTexto(formulario.fecha) ?? new Date(),
        mode: 'date',
        minimumDate: fechaDesdeTexto(minimo) ?? new Date(),
        onChange: (_evento: DateTimePickerEvent, seleccionada?: Date) => {
          if (seleccionada) onCambiar('fecha', textoFecha(seleccionada));
        },
      });
      return;
    }
    onMostrarFecha(true);
  };

  const abrirHora = () => {
    onMostrarHora(true);
  };

  return (
    <>
      <View style={styles.encabezado}>
        <Text style={styles.marca}>Aura Stetic Spa</Text>
        <Text style={styles.script}>Reserva tu momento</Text>
        <Text style={styles.titulo}>Agenda tu cita</Text>
        <Text style={styles.subtitulo}>
          Elige el tratamiento, el día y la hora que mejor te queden.
        </Text>
      </View>

      <View style={styles.tarjeta}>
        <Text style={styles.etiqueta}>Tu nombre</Text>
        <TextInput
          value={formulario.nombre}
          onChangeText={(valor) => onCambiar('nombre', valor)}
          style={styles.input}
          placeholder="Nombre y apellido"
          placeholderTextColor="#9a8d82"
          autoCapitalize="words"
        />

        <Text style={styles.etiqueta}>Tu teléfono</Text>
        <TextInput
          value={formulario.telefono}
          onChangeText={(valor) =>
            onCambiar('telefono', valor.replace(/\D/g, '').slice(0, 10))
          }
          style={styles.input}
          placeholder="0990000000"
          placeholderTextColor="#9a8d82"
          keyboardType="phone-pad"
          maxLength={10}
        />

        <Text style={styles.etiqueta}>Tratamiento que deseas</Text>
        <Pressable
          style={[styles.input, styles.selector]}
          onPress={() => onMostrarServicios(true)}
        >
          <Text style={formulario.servicio ? styles.selectorTexto : styles.placeholder}>
            {formulario.servicio || 'Elige un tratamiento…'}
          </Text>
          <Text style={styles.chevron}>⌄</Text>
        </Pressable>

        <View style={styles.fila}>
          <View style={styles.campoMitad}>
            <Text style={styles.etiqueta}>Día que prefieres</Text>
            {Platform.OS === 'web' ? (
              <TextInput
                value={formulario.fecha}
                onChangeText={(valor) => onCambiar('fecha', valor)}
                style={styles.input}
                placeholder="AAAA-MM-DD"
                placeholderTextColor="#9a8d82"
                autoCapitalize="none"
              />
            ) : (
              <Pressable style={[styles.input, styles.selector]} onPress={abrirFecha}>
                <Text style={formulario.fecha ? styles.selectorTexto : styles.placeholder}>
                  {formulario.fecha ? fechaBonita(formulario.fecha) : 'Seleccionar día'}
                </Text>
              </Pressable>
            )}
          </View>
          <View style={styles.campoMitad}>
            <Text style={styles.etiqueta}>Hora aproximada</Text>
            <Pressable style={[styles.input, styles.selector]} onPress={abrirHora}>
              <Text style={formulario.hora ? styles.selectorTexto : styles.placeholder}>
                {formulario.hora ? horaBonita(formulario.hora) : 'Seleccionar hora'}
              </Text>
            </Pressable>
          </View>
        </View>

        {Platform.OS === 'web' && (
          <Text style={styles.ayuda}>
            Horarios disponibles: 08:00, 09:00, 10:00, 11:00, 12:00, 14:00, 15:00, 16:00 y 17:00.
          </Text>
        )}
        {mostrarFecha && Platform.OS === 'ios' && (
          <DateTimePicker
            value={fechaDesdeTexto(formulario.fecha) ?? fechaDesdeTexto(minimo) ?? new Date()}
            mode="date"
            minimumDate={fechaDesdeTexto(minimo) ?? new Date()}
            display="spinner"
            onChange={(_evento, seleccionada) => {
              if (seleccionada) onCambiar('fecha', textoFecha(seleccionada));
              onMostrarFecha(false);
            }}
          />
        )}

        <Text style={styles.etiqueta}>Número de comprobante</Text>
        <TextInput
          value={formulario.numeroComprobante}
          onChangeText={(valor) => onCambiar('numeroComprobante', valor.slice(0, 50))}
          style={styles.input}
          placeholder="Ingresa el número del comprobante"
          placeholderTextColor="#9a8d82"
          autoCapitalize="characters"
          maxLength={50}
        />

        <Text style={styles.etiqueta}>Nombre del banco</Text>
        <TextInput
          value={formulario.banco}
          onChangeText={(valor) => onCambiar('banco', valor.slice(0, 100))}
          style={styles.input}
          accessibilityLabel="Nombre del banco"
          placeholder="Escribe el nombre del banco"
          placeholderTextColor="#9a8d82"
          autoCapitalize="words"
          maxLength={100}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Elegir banco de Ecuador"
          onPress={() => setMostrarBancos(true)}
          style={styles.opcion}
        >
          <Text style={styles.opcionTextoActiva}>Elegir de la lista de bancos</Text>
        </Pressable>

        <Text style={styles.etiqueta}>
          Algo que debamos saber <Text style={styles.opcional}>opcional</Text>
        </Text>
        <TextInput
          value={formulario.notas}
          onChangeText={(valor) => onCambiar('notas', valor.slice(0, 200))}
          style={[styles.input, styles.textarea]}
          placeholder="Alergias, primera vez, dudas sobre el tratamiento…"
          placeholderTextColor="#9a8d82"
          multiline
          maxLength={200}
          textAlignVertical="top"
        />

        <Text style={styles.resumenTitulo}>Mensaje de la reserva</Text>
        <View style={styles.resumen}>
          <Text style={styles.resumenTexto}>
            {formulario.nombre || formulario.servicio
              ? resumen
              : 'Completa el formulario y aquí verás el mensaje.'}
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.boton,
            guardando && styles.botonDeshabilitado,
            pressed && styles.botonPresionado,
          ]}
          onPress={onEnviar}
          disabled={guardando}
        >
          <Text style={styles.botonTexto}>
            {guardando ? 'Guardando…' : 'Enviar reserva'}
          </Text>
        </Pressable>

        <Text style={styles.ubicacion}>Portoviejo · Ciudadela El Maestro · Manabí</Text>
      </View>

      <Modal
        visible={mostrarBancos}
        transparent
        animationType="slide"
        onRequestClose={() => setMostrarBancos(false)}
      >
        <Pressable style={styles.modalCapa} onPress={() => setMostrarBancos(false)}>
          <Pressable style={styles.modalLista} onPress={(evento) => evento.stopPropagation()}>
            <View style={styles.modalCabecera}>
              <Text style={styles.modalTitulo}>Elige un banco</Text>
              <Pressable accessibilityRole="button" onPress={() => setMostrarBancos(false)}>
                <Text style={styles.modalCerrar}>Cerrar</Text>
              </Pressable>
            </View>
            <ScrollView>
              {BANCOS.map((banco) => (
                <Pressable
                  key={banco}
                  accessibilityRole="button"
                  accessibilityState={{ selected: formulario.banco === banco }}
                  style={[styles.opcion, formulario.banco === banco && styles.opcionActiva]}
                  onPress={() => {
                    onCambiar('banco', banco);
                    setMostrarBancos(false);
                  }}
                >
                  <Text style={[styles.opcionTexto, formulario.banco === banco && styles.opcionTextoActiva]}>
                    {banco}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
      <Modal
        visible={mostrarServicios}
        transparent
        animationType="slide"
        onRequestClose={() => onMostrarServicios(false)}
      >
        <Pressable
          style={styles.modalCapa}
          onPress={() => onMostrarServicios(false)}
        >
          <View style={styles.modalLista}>
            <View style={styles.modalCabecera}>
              <Text style={styles.modalTitulo}>Elige un tratamiento</Text>
              <Pressable onPress={() => onMostrarServicios(false)}>
                <Text style={styles.modalCerrar}>Cerrar</Text>
              </Pressable>
            </View>
            <ScrollView>
              {SERVICIOS.map(({ nombre }) => (
                <Pressable
                  key={nombre}
                  style={[
                    styles.opcion,
                    formulario.servicio === nombre && styles.opcionActiva,
                  ]}
                  onPress={() => {
                    onCambiar('servicio', nombre);
                    onMostrarServicios(false);
                  }}
                >
                  <Text
                    style={[
                      styles.opcionTexto,
                      formulario.servicio === nombre && styles.opcionTextoActiva,
                    ]}
                  >
                    {nombre}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
      <Modal
        visible={mostrarHora}
        transparent
        animationType="slide"
        onRequestClose={() => onMostrarHora(false)}
      >
        <Pressable
          style={styles.modalCapa}
          onPress={() => onMostrarHora(false)}
        >
          <Pressable
            style={styles.modalLista}
            onPress={(evento) => evento.stopPropagation()}
          >
            <View style={styles.modalCabecera}>
              <Text style={styles.modalTitulo}>Elige una hora</Text>
              <Pressable onPress={() => onMostrarHora(false)}>
                <Text style={styles.modalCerrar}>Cerrar</Text>
              </Pressable>
            </View>
            {!disponibilidadCargada ? (
              <View style={styles.opcion}>
                <Text style={styles.placeholder}>
                  {cargandoDisponibilidad
                    ? 'Consultando horarios…'
                    : errorDisponibilidad || 'Elige una fecha para consultar los horarios.'}
                </Text>
                {!cargandoDisponibilidad && errorDisponibilidad !== '' && (
                  <Pressable onPress={onActualizarDisponibilidad}>
                    <Text style={styles.modalCerrar}>Volver a consultar</Text>
                  </Pressable>
                )}
              </View>
            ) : (
              <ScrollView>
                {HORARIOS_DISPONIBLES.map((hora) => {
                  const ocupada = horasOcupadas.includes(hora);
                  const pasada = horasPasadas.includes(hora);
                  return (
                    <Pressable
                      key={hora}
                      disabled={ocupada || pasada}
                      style={[
                        styles.opcion,
                        formulario.hora === hora && styles.opcionActiva,
                        (ocupada || pasada) && styles.opcionDeshabilitada,
                      ]}
                      onPress={() => {
                        onCambiar('hora', hora);
                        onMostrarHora(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.opcionTexto,
                          formulario.hora === hora && styles.opcionTextoActiva,
                          (ocupada || pasada) && styles.opcionTextoDeshabilitada,
                        ]}
                      >
                        {horaBonita(hora)}
                        {pasada ? ' · Hora pasada' : ocupada ? ' · No disponible' : ''}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
