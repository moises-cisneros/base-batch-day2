// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script} from "forge-std/Script.sol";
import {console} from "forge-std/console.sol";
import {TipGreeter} from "../src/TipGreeter.sol";

contract Deploy is Script {
    function run() external {
        /*uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        TipGreeter tipGreeter = new TipGreeter();

        vm.stopBroadcast();
*/
        vm.startBroadcast();
        TipGreeter tipGreeter = new TipGreeter();
        vm.stopBroadcast();

        console.log("TipGreeter deployed at:", address(tipGreeter));
        console.log("Save this address for the frontend:", address(tipGreeter));
    }
}
