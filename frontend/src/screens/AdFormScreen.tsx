import React, { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors, radius } from '../theme';
import Button from '../components/Button';
import Chip from '../components/Chip';
import Header from '../components/Header';
import Input from '../components/Input';
import Notice from '../components/Notice';
import { useApp } from '../contexts/AppContext';
import { createAnuncio, updateAnuncio } from '../services/anuncios';
import { getErrorMessage } from '../services/api';
import { Anuncio, STATUS_LABEL, Status } from '../types';

const REGRAS_DA_CASA = [
  'Não fumar',
  'Proibido som após as 21h',
  'Proibido festas',
  'Não são permitidos animais',
  'Manter áreas comuns limpas',
  'Respeitar os horários de silêncio',
  'Não receber visitas sem autorização',
  'Outras regras',
];
const COMODIDADES = ['Mobiliado', 'Wi-Fi', 'Lavanderia', 'Garagem'];

/** Criar (sem params) ou editar (params.anuncio) um anúncio — campos conforme o contrato real da API. */
export default function AdFormScreen() {
  const nav = useNavigation<any>();
  const edit: Anuncio | undefined = useRoute<any>().params?.anuncio;
  const { categorias, categoriasError, reloadCategorias } = useApp();

  const [f, setF] = useState({
    titulo: edit?.titulo ?? '',
    preco: edit ? String(edit.preco) : '',
    localizacao: edit?.localizacao ?? '',
    quartos: edit ? String(edit.quartos) : '1',
    banheiros: edit ? String(edit.banheiros) : '1',
    moradores: edit?.moradores != null ? String(edit.moradores) : '',
    descricao: edit?.descricao ?? '',
    outrasRegras: edit?.outrasRegras ?? '',
  });
  const [categoriaId, setCategoriaId] = useState<number | undefined>(edit?.categoriaId);
  const [status, setStatus] = useState<Status>(edit?.status ?? 'published');
  const [fotos, setFotos] = useState<string[]>(edit?.fotos ?? []);
  const [regras, setRegras] = useState<string[]>(edit?.regras ?? []);
  const [comodidades, setComodidades] = useState<string[]>(edit?.comodidades ?? []);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }));
  const int = (v: string) => v.replace(/\D/g, '');

  const escolherFoto = async () => {
    setSelecting(true);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permissão necessária', 'Permita o acesso às fotos para selecionar uma imagem.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 1,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      const maiorLado = Math.max(asset.width, asset.height);
      const resize = maiorLado > 1280
        ? [{ resize: asset.width >= asset.height ? { width: 1280 } : { height: 1280 } }]
        : [];
      const imagem = await ImageManipulator.manipulateAsync(asset.uri, resize, {
        compress: 0.65,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      });
      const base64 = imagem.base64;
      if (!base64) throw new Error('Não foi possível processar a imagem selecionada.');
      if ((base64.length * 3 / 4) - (base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0) > 1024 * 1024) {
        Alert.alert('Foto muito grande', 'Escolha uma imagem de até 1 MB.');
        return;
      }
      setFotos((atuais) => [...atuais, `data:image/jpeg;base64,${base64}`]);
    } catch (error) {
      Alert.alert('Não foi possível selecionar a foto', getErrorMessage(error));
    } finally {
      setSelecting(false);
    }
  };

  const submit = async () => {
    const e: Record<string, string> = {};
    const preco = Number(f.preco.includes(',') ? f.preco.replace(/\./g, '').replace(',', '.') : f.preco);
    if (f.titulo.trim().length < 3) e.titulo = 'Informe um título (mín. 3 caracteres).';
    if (!Number.isFinite(preco) || !(preco > 0)) e.preco = 'Informe um preço maior que zero.';
    if (!categoriaId) e.categoria = 'Selecione o tipo de moradia.';
    if (!f.localizacao.trim()) e.localizacao = 'Informe bairro e cidade.';
    if (f.quartos === '') e.quartos = 'Informe a quantidade.';
    if (f.banheiros === '') e.banheiros = 'Informe a quantidade.';
    if (f.moradores !== '' && !Number.isSafeInteger(Number(f.moradores))) e.moradores = 'Informe uma quantidade válida.';
    if (!f.descricao.trim()) e.descricao = 'Descreva a vaga.';
    if (f.outrasRegras.trim().length > 1000) e.outrasRegras = 'Use no máximo 1000 caracteres.';
    setErrs(e);
    if (Object.keys(e).length) return;

    const body = {
      titulo: f.titulo.trim(),
      descricao: f.descricao.trim(),
      preco,
      localizacao: f.localizacao.trim(),
      quartos: Number(f.quartos),
      banheiros: Number(f.banheiros),
      moradores: f.moradores === '' ? null : Number(f.moradores),
      categoriaId: categoriaId as number,
      fotos,
      regras,
      comodidades,
      outrasRegras: f.outrasRegras.trim(),
      ...(edit ? { status } : {}),
    };
    setBusy(true);
    try {
      edit ? await updateAnuncio(edit.id, body) : await createAnuncio(body);
      Alert.alert(edit ? 'Anúncio atualizado' : 'Anúncio publicado', edit ? 'As alterações foram salvas.' : 'Sua vaga já está na lista.', [
        { text: 'OK', onPress: () => nav.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Não foi possível salvar', getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Header title={edit ? 'Editar vaga' : 'Anunciar nova vaga'} back />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <Text style={s.kicker}>DADOS DO IMÓVEL</Text>
          <Text style={s.title}>Conte sobre a vaga</Text>
          <Text style={s.sub}>Preencha as informações e indique onde a moradia está localizada.</Text>

          <Input label="Título do anúncio" placeholder="Ex.: Quarto mobiliado perto da UFC" value={f.titulo} onChangeText={set('titulo')} autoCapitalize="sentences" error={errs.titulo} />
          <Input label="Preço mensal (R$)" icon="cash-outline" placeholder="0,00" value={f.preco} onChangeText={(t) => set('preco')(t.replace(/[^\d.,]/g, ''))} keyboardType="decimal-pad" error={errs.preco} />

          <Text style={s.label}>Tipo de moradia</Text>
          {categoriasError ? (
            <>
              <Notice text={`Categorias indisponíveis: ${categoriasError}`} />
              <Button title="Recarregar categorias" variant="outline" onPress={reloadCategorias} style={{ marginBottom: 14 }} />
            </>
          ) : (
            <View style={s.chips}>
              {categorias.map((c) => (
                <Chip key={c.id} label={c.nome} selected={categoriaId === c.id} onPress={() => setCategoriaId(c.id)} />
              ))}
            </View>
          )}
          {errs.categoria ? <Text style={s.err}>{errs.categoria}</Text> : null}

          <Input label="Localização (bairro, cidade)" icon="location-outline" placeholder="Ex.: Centro, Quixadá" value={f.localizacao} onChangeText={set('localizacao')} autoCapitalize="words" error={errs.localizacao} />
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ flex: 1 }}><Input label="Quartos" icon="bed-outline" value={f.quartos} onChangeText={(t) => set('quartos')(int(t))} keyboardType="number-pad" error={errs.quartos} /></View>
            <View style={{ flex: 1 }}><Input label="Banheiros" icon="water-outline" value={f.banheiros} onChangeText={(t) => set('banheiros')(int(t))} keyboardType="number-pad" error={errs.banheiros} /></View>
          </View>
          <Input label="Moradores atuais (opcional)" icon="people-outline" placeholder="Ex.: 3" value={f.moradores} onChangeText={(t) => set('moradores')(int(t))} keyboardType="number-pad" error={errs.moradores} />
          <Text style={s.label}>Comodidades</Text>
          <View style={s.chips}>
            {COMODIDADES.map((comodidade) => (
              <Chip
                key={comodidade}
                label={comodidade}
                checkbox
                selected={comodidades.includes(comodidade)}
                onPress={() => setComodidades((atuais) => atuais.includes(comodidade) ? atuais.filter((item) => item !== comodidade) : [...atuais, comodidade])}
              />
            ))}
          </View>
          <Notice tone="info" text="CEP, rua, número e complemento ainda não existem na API; a localização é um único campo de texto." />

          {edit ? (
            <>
              <Text style={s.label}>Status</Text>
              <View style={s.chips}>
                {(Object.keys(STATUS_LABEL) as Status[]).map((st) => (
                  <Chip key={st} label={STATUS_LABEL[st]} selected={status === st} onPress={() => setStatus(st)} />
                ))}
              </View>
            </>
          ) : null}

          <Text style={s.label}>Fotos da vaga</Text>
          <View style={s.photos}>
            <View style={s.previews}>
              {fotos.map((foto, index) => (
                <View key={index} style={s.preview}>
                  <Image source={{ uri: foto }} style={s.previewImage} />
                  <Pressable accessibilityLabel={`Remover foto ${index + 1}`} onPress={() => setFotos((atuais) => atuais.filter((_, i) => i !== index))} style={s.remove}>
                    <Ionicons name="close-circle" size={26} color={colors.danger} />
                  </Pressable>
                </View>
              ))}
            </View>
            {fotos.length < 3 ? <Button title="Selecionar foto" variant="outline" onPress={escolherFoto} loading={selecting} /> : null}
            <Text style={s.photosS}>Até 3 fotos. As imagens são reduzidas antes do envio (máximo de 1 MB cada).</Text>
          </View>

          <Input label="Descrição" placeholder="Conte como é o espaço, quem já mora lá e o que torna essa vaga especial..." value={f.descricao} onChangeText={set('descricao')} multiline autoCapitalize="sentences" error={errs.descricao} />
          <Text style={s.label}>Regras da casa</Text>
          <View style={s.chips}>
            {REGRAS_DA_CASA.map((regra) => (
              <Chip
                key={regra}
                label={regra}
                checkbox
                selected={regras.includes(regra)}
                onPress={() => setRegras((atuais) => atuais.includes(regra) ? atuais.filter((item) => item !== regra) : [...atuais, regra])}
              />
            ))}
          </View>
          <Input label="Outras regras" placeholder="Descreva outras condições, se necessário." value={f.outrasRegras} onChangeText={set('outrasRegras')} multiline maxLength={1000} autoCapitalize="sentences" error={errs.outrasRegras} />
          <Button title={edit ? 'Salvar alterações' : 'Publicar anúncio'} onPress={submit} loading={busy} disabled={selecting} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: colors.accent },
  title: { fontSize: 22, color: colors.text, marginTop: 4 },
  sub: { fontSize: 13, color: colors.muted, marginTop: 4, marginBottom: 18 },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 },
  err: { color: colors.danger, fontSize: 12, marginBottom: 10 },
  photos: { alignItems: 'center', padding: 20, borderRadius: radius.md, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.sandDark, backgroundColor: colors.sand, marginBottom: 16 },
  photosS: { fontSize: 11.5, color: colors.muted, marginTop: 2, textAlign: 'center' },
  previews: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  preview: { width: 80, height: 80 },
  previewImage: { width: 80, height: 80, borderRadius: radius.md },
  remove: { position: 'absolute', top: -6, right: -6 },
});
