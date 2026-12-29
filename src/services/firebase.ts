
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  onSnapshot,
  query,
  where
} from 'firebase/firestore';
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL
} from 'firebase/storage';
import { useEffect, useState } from 'react';

const e = import.meta.env;

const app = initializeApp({
  apiKey: e.VITE_FIREBASE_API_KEY,
  authDomain: e.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: e.VITE_FIREBASE_PROJECT_ID,
  storageBucket: e.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: e.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: e.VITE_FIREBASE_APP_ID,
});

export const auth = getAuth(app);
export const db = getFirestore(app);

const storage = getStorage(app);

export async function upload(f: File) {
  const r = ref(storage, `imagens/${Date.now()}-${f.name}`);
  await uploadBytes(r, f);
  return getDownloadURL(r);
}

export function useLista(nome: string, soAtivas = false) {
  const [s, set] = useState<{
    dados: any[];
    carregando: boolean;
    erro?: string;
  }>({
    dados: [],
    carregando: true
  });

  useEffect(() => {
    const c = collection(db, nome);

    return onSnapshot(
      soAtivas ? query(c, where('ativa', '==', true)) : c,
      q => set({
        carregando: false,
        dados: q.docs
          .map(d => ({ ...d.data(), id: d.id }) as any)
          .sort((a, b) => a.ordem - b.ordem)
      }),
      () => set({
        dados: [],
        carregando: false,
        erro: 'Não foi possível carregar. Verifique a conexão e recarregue a página.'
      })
    );
  }, [nome, soAtivas]);

  return s;
}

export function useConfig() {
  const [c, set] = useState<any>({
    nome: 'Churras no Ponto',
    subtitulo: 'Campo Limpo'
  });

  useEffect(
    () => onSnapshot(
      doc(db, 'configuracoes', 'restaurante'),
      d => {
        if (d.exists()) set(d.data());
      },
      () => {}
    ),
    []
  );

  return c;
}

export const brl = (n: number) =>
  n.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
