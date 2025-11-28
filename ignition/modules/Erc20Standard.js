import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const tokenName = "Dollypee";
const tokenSymbol = "DLP";

const ERC20TokenModule = buildModule("ERC20TokenModule", (m) => {
    const erc20TokenName = m.getParameter("tokenName", tokenName);
    const erc20TokenSymbol = m.getParameter("tokenSymbol", tokenSymbol);

    const erc20token = m.contract("ERC20Token", [
        erc20TokenName,
        erc20TokenSymbol
    ]);

    return { erc20token };
});

export default ERC20TokenModule;