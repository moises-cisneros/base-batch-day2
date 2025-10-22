import TipGreeterAbi from './TipGreeter.abi.json';
import type { Abi } from 'viem';

// Dirección del contrato desplegado en Base Sepolia
export const TIP_GREETER_ADDRESS = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}`) || '0x';

// ABI del contrato TipGreeter
export const TIP_GREETER_ABI = TipGreeterAbi as Abi;

// Tipo para los mensajes del contrato
export interface Message {
  sender: string;
  text: string;
  tipAmount: bigint;
  timestamp: bigint;
}

export interface MessageDisplay {
  sender: string;
  text: string;
  tipAmount: string;
  timestamp: string;
}
