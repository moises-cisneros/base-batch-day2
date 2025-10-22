// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title TipGreeter - Mensajes con propina en Base
/// @notice Permite enviar saludos con o sin propina, listar mensajes y balances del contrato
contract TipGreeter {
    struct Message {
        address sender;
        string text;
        uint256 tipAmount;
        uint256 timestamp;
    }

    Message[] private _messages;
    mapping(address => uint256) public totalTipsSent;
    address public owner;

    event MessageSent(address indexed sender, string text, uint256 tipAmount, uint256 timestamp);
    event Withdrawn(address indexed to, uint256 amount);
    event OwnerChanged(address indexed previousOwner, address indexed newOwner);

    /// @notice Envía un mensaje, opcionalmente con ETH como propina
    function sendMessage(string calldata text) external payable {
        _messages.push(Message(msg.sender, text, msg.value, block.timestamp));
        totalTipsSent[msg.sender] += msg.value;
        emit MessageSent(msg.sender, text, msg.value, block.timestamp);
    }

    /// @notice Establece el owner en el despliegue
    constructor() {
        owner = msg.sender;
        emit OwnerChanged(address(0), owner);
    }

    /// @notice Devuelve todos los mensajes
    function getMessages() external view returns (Message[] memory) {
        return _messages;
    }

    /// @notice Devuelve la cantidad de mensajes totales
    function getMessageCount() external view returns (uint256) {
        return _messages.length;
    }

    /// @notice Devuelve el balance actual del contrato
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }

    /// @notice Permite al owner retirar las propinas acumuladas
    /// @notice Retira los fondos acumulados del contrato al `to` especificado.
    /// @dev Solo el owner puede ejecutar esta función.
    function withdrawTips(address payable to) external {
        require(msg.sender == owner, "Solo el owner puede retirar");
        uint256 balance = address(this).balance;
        require(balance > 0, "No hay fondos para retirar");
        to.transfer(balance);
        emit Withdrawn(to, balance);
    }

    /// @notice Permite cambiar el owner del contrato.
    /// @dev Solo el owner actual puede cambiar el owner.
    function changeOwner(address newOwner) external {
        require(msg.sender == owner, "Solo el owner puede cambiar owner");
        require(newOwner != address(0), "Owner no puede ser cero");
        emit OwnerChanged(owner, newOwner);
        owner = newOwner;
    }
}