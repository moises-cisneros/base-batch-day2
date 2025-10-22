"use client";

import Image from "next/image";
import ClientWallet from "../components/ClientWallet";
import { useEffect, useState, useCallback } from "react";
import { useAccount, useWalletClient, usePublicClient } from 'wagmi';
import { parseEther, formatEther, type Address as ViemAddress } from 'viem';
import { TIP_GREETER_ABI, TIP_GREETER_ADDRESS, type MessageDisplay } from '@/contracts/config';

export default function Home() {
  const { address, isConnected } = useAccount();
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();

  const [contractBalance, setContractBalance] = useState<string>("0");
  const [messages, setMessages] = useState<MessageDisplay[]>([]);
  const [messageText, setMessageText] = useState<string>("");
  const [tipEth, setTipEth] = useState<string>("0");
  const [contractAddress, setContractAddress] = useState<string>(TIP_GREETER_ADDRESS || "");
  const [isLoading, setIsLoading] = useState(false);

  // Cargar datos del contrato
  const loadContractData = useCallback(async () => {
    if (!publicClient || !contractAddress || contractAddress.length !== 42) return;

    setIsLoading(true);
    try {
      // Leer balance del contrato
      const balance = await publicClient.readContract({
        address: contractAddress as ViemAddress,
        abi: TIP_GREETER_ABI,
        functionName: 'getContractBalance',
      });
      setContractBalance(formatEther(balance as bigint));

      // Leer mensajes
      type MessageRaw = {
        sender: ViemAddress | string;
        text: string;
        tipAmount: bigint;
        timestamp: bigint;
      };

      const messagesRaw = await publicClient.readContract({
        address: contractAddress as ViemAddress,
        abi: TIP_GREETER_ABI,
        functionName: 'getMessages',
      }) as MessageRaw[];

      // Formatear mensajes
      const formattedMessages = (messagesRaw || []).map((m: MessageRaw) => ({
        sender: m.sender,
        text: m.text,
        tipAmount: formatEther(m.tipAmount),
        timestamp: new Date(Number(m.timestamp) * 1000).toLocaleString(),
      }));

      setMessages(formattedMessages);
    } catch (error) {
      console.error('Error loading contract data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [publicClient, contractAddress]);

  useEffect(() => {
    if (contractAddress) {
      loadContractData();
    }
  }, [loadContractData, contractAddress]);

  // Enviar mensaje con propina
  async function sendMessageWithTip(e: React.FormEvent) {
    e.preventDefault();
    if (!contractAddress || !isConnected || !walletClient || !address) {
      alert('Por favor conecta tu wallet primero');
      return;
    }

    setIsLoading(true);
    try {
      const hash = await walletClient.writeContract({
        address: contractAddress as ViemAddress,
        abi: TIP_GREETER_ABI,
        functionName: 'sendMessage',
        args: [messageText],
        value: parseEther(tipEth || "0"),
      });

      console.log('Transaction hash:', hash);

      // Esperar confirmación
      if (publicClient) {
        await publicClient.waitForTransactionReceipt({ hash });
      }

      alert('¡Mensaje enviado exitosamente!');
      setMessageText("");
      setTipEth("0");
      await loadContractData();
    } catch (error: unknown) {
      console.error('Error sending message:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      alert(`Error: ${errorMessage || 'No se pudo enviar el mensaje'}`);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="container">
      <header style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        <ClientWallet />
      </header>

      <main className="card">
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <Image priority src="/sphere.svg" alt="Sphere" width={64} height={64} />
          <div>
            <h1 style={{ margin: 0 }}>TipGreeter</h1>
            <div className="muted">Mensajes con propina en Base Sepolia</div>
          </div>
        </div>

        <section style={{ marginTop: 20 }}>
          <div className="row">
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="muted">Contract:</span>
              <input type="text" value={contractAddress} onChange={(e) => setContractAddress(e.target.value)} placeholder="0x..." style={{ width: 380 }} />
            </label>
            <button className="btn" onClick={() => loadContractData()} disabled={isLoading}>{isLoading ? 'Cargando...' : 'Load'}</button>
            <button className="btn secondary" onClick={() => setContractAddress(TIP_GREETER_ADDRESS)}>Use Default</button>
          </div>

          {isConnected && address && (
            <div className="card" style={{ marginTop: 12 }}>
              <strong>Contract Balance:</strong> {contractBalance} ETH
            </div>
          )}
        </section>

        <section style={{ marginTop: 18 }}>
          <h2>Enviar saludo + propina</h2>
          {isConnected ? (
            <form onSubmit={sendMessageWithTip} className="card">
              <div className="col">
                <textarea value={messageText} onChange={(e) => setMessageText(e.target.value)} rows={3} placeholder="Tu mensaje" required />
              </div>
              <div className="row" style={{ marginTop: 8 }}>
                <label className="muted">Tip (ETH): <input type="number" step="0.001" value={tipEth} onChange={(e) => setTipEth(e.target.value)} style={{ width: 120, marginLeft: 8 }} /></label>
                <button className="btn" type="submit" disabled={isLoading}>{isLoading ? 'Enviando...' : 'Enviar'}</button>
              </div>
            </form>
          ) : (
            <div className="card muted" style={{ textAlign: 'center' }}>Conecta tu wallet para enviar mensajes</div>
          )}
        </section>

        <section style={{ marginTop: 18 }}>
          <h2>Mensajes ({messages.length})</h2>
          <div className="card" style={{ maxHeight: 420, overflowY: 'auto' }}>
            {messages.length === 0 ? (
              <p className="muted" style={{ textAlign: 'center' }}>{contractAddress ? 'No hay mensajes aún' : 'Ingresa una dirección de contrato'}</p>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {messages.map((m, i) => (
                  <li key={i} className="card" style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div><strong style={{ color: 'var(--primary)' }}>{m.sender.slice(0,6)}...{m.sender.slice(-4)}</strong></div>
                      <div style={{ color: 'var(--success)', fontWeight: 700 }}>{m.tipAmount} ETH</div>
                    </div>
                    <div style={{ marginTop: 6 }}>{m.text}</div>
                    <div className="muted" style={{ marginTop: 6, fontSize: 12 }}>{m.timestamp}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}