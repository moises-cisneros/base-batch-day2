// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script} from "forge-std/Script.sol";
import {console} from "forge-std/console.sol";
import {TipGreeter} from "../src/TipGreeter.sol";

contract Interact is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address contractAddress = vm.envAddress("CONTRACT_ADDRESS");

        TipGreeter tipGreeter = TipGreeter(contractAddress);

        console.log("Interactuando con TipGreeter en:", contractAddress);
        console.log("Owner del contrato:", tipGreeter.owner());

        console.log("Balance del contrato:", tipGreeter.getContractBalance());
        console.log("Cantidad de mensajes:", tipGreeter.getMessageCount());

        vm.startBroadcast(deployerPrivateKey);

        tipGreeter.sendMessage("Hola desde Foundry!");
        tipGreeter.sendMessage{value: 0.0001 ether}("Este mensaje tiene propina!");

        vm.stopBroadcast();

        TipGreeter.Message[] memory messages = tipGreeter.getMessages();
        for (uint i = 0; i < messages.length; i++) {
            console.log("Mensaje #", i);
            console.log("  Sender:", messages[i].sender);
            console.log("  Text:", messages[i].text);
            console.log("  Tip:", messages[i].tipAmount);
            console.log("  Timestamp:", messages[i].timestamp);
        }
    }

    function withdraw() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address contractAddress = vm.envAddress("CONTRACT_ADDRESS");

        TipGreeter tipGreeter = TipGreeter(contractAddress);

        vm.startBroadcast(deployerPrivateKey);
        address payable recipient = payable(vm.addr(deployerPrivateKey));
        tipGreeter.withdrawTips(recipient);
        vm.stopBroadcast();

        console.log("Withdraw executed to:", recipient);
    }
}
