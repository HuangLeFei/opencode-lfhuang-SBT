// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title SBT (Soul Bound Token)
 * @dev 灵魂绑定代币合约，每个地址只能铸造一个SBT
 * @notice SBT一旦铸造就无法转移，代表用户的身份标识
 */
contract SBT is ERC721, Ownable {
    uint256 private _nextTokenId = 1;

    // SBT元数据结构
    struct SBTMetadata {
        string name;
        string description;
        string image;
        uint256 mintedAt;
    }

    // 地址到SBT的映射
    mapping(address => uint256) private _addressToTokenId;

    // Token ID到元数据的映射
    mapping(uint256 => SBTMetadata) private _tokenMetadata;

    // 铸造事件
    event SBTMinted(
        address indexed owner,
        uint256 indexed tokenId,
        string name,
        string description,
        string image
    );

    // 销毁事件
    event SBTBurned(address indexed owner, uint256 indexed tokenId);

    constructor() ERC721("Soul Bound Token", "SBT") Ownable(msg.sender) {}

    /**
     * @dev 铸造SBT
     * @param name SBT名称
     * @param description SBT描述
     * @param image SBT图片URL
     */
    function mint(
        string memory name,
        string memory description,
        string memory image
    ) external {
        require(bytes(name).length > 0, "SBT: name cannot be empty");
        require(
            bytes(description).length > 0,
            "SBT: description cannot be empty"
        );
        require(
            _addressToTokenId[msg.sender] == 0,
            "SBT: address already has SBT"
        );

        uint256 tokenId = _nextTokenId;
        _nextTokenId++;

        // 铸造代币
        _safeMint(msg.sender, tokenId);

        // 存储元数据
        _tokenMetadata[tokenId] = SBTMetadata({
            name: name,
            description: description,
            image: image,
            mintedAt: block.timestamp
        });

        // 记录地址映射
        _addressToTokenId[msg.sender] = tokenId;

        emit SBTMinted(msg.sender, tokenId, name, description, image);
    }

    /**
     * @dev 销毁自己的SBT
     */
    function burn() external {
        uint256 tokenId = _addressToTokenId[msg.sender];
        require(tokenId > 0, "SBT: no SBT to burn");
        require(ownerOf(tokenId) == msg.sender, "SBT: not token owner");

        // 清除映射
        delete _addressToTokenId[msg.sender];
        delete _tokenMetadata[tokenId];

        // 销毁代币
        _burn(tokenId);

        emit SBTBurned(msg.sender, tokenId);
    }

    /**
     * @dev 管理员销毁指定地址的SBT
     * @param owner SBT持有者地址
     */
    function burnByAdmin(address owner) external onlyOwner {
        uint256 tokenId = _addressToTokenId[owner];
        require(tokenId > 0, "SBT: address has no SBT");
        require(ownerOf(tokenId) == owner, "SBT: not token owner");

        // 清除映射
        delete _addressToTokenId[owner];
        delete _tokenMetadata[tokenId];

        // 销毁代币
        _burn(tokenId);

        emit SBTBurned(owner, tokenId);
    }

    /**
     * @dev 检查地址是否拥有SBT
     * @param owner 要检查的地址
     * @return 是否拥有SBT
     */
    function hasSBT(address owner) external view returns (bool) {
        return _addressToTokenId[owner] > 0;
    }

    /**
     * @dev 获取地址的TokenID
     * @param owner 地址
     * @return tokenId Token ID (如果没有SBT则返回0)
     */
    function tokenOfOwner(address owner) external view returns (uint256) {
        return _addressToTokenId[owner];
    }

    /**
     * @dev 获取地址的SBT信息
     * @param owner 地址
     * @return name SBT名称
     * @return description SBT描述
     * @return image SBT图片URL
     * @return tokenId Token ID
     * @return mintedAt 铸造时间
     */
    function getSBT(
        address owner
    )
        external
        view
        returns (
            string memory name,
            string memory description,
            string memory image,
            uint256 tokenId,
            uint256 mintedAt
        )
    {
        tokenId = _addressToTokenId[owner];
        require(tokenId > 0, "SBT: address does not have SBT");

        SBTMetadata memory metadata = _tokenMetadata[tokenId];
        return (
            metadata.name,
            metadata.description,
            metadata.image,
            tokenId,
            metadata.mintedAt
        );
    }

    /**
     * @dev 获取SBT元数据
     * @param tokenId Token ID
     * @return metadata SBT元数据结构
     */
    function getMetadata(
        uint256 tokenId
    ) external view returns (SBTMetadata memory) {
        require(ownerOf(tokenId) != address(0), "SBT: token does not exist");
        return _tokenMetadata[tokenId];
    }

    /**
     * @dev 获取Token URI
     * @param tokenId Token ID
     * @return Token URI (Base64编码的JSON)
     */
    function tokenURI(
        uint256 tokenId
    ) public view override returns (string memory) {
        require(ownerOf(tokenId) != address(0), "SBT: token does not exist");

        SBTMetadata memory metadata = _tokenMetadata[tokenId];

        // 构建JSON元数据
        string memory json = string(
            abi.encodePacked(
                '{"name":"',
                metadata.name,
                '","description":"',
                metadata.description,
                '","image":"',
                metadata.image,
                '","attributes":[',
                '{"trait_type":"Type","value":"Soul Bound Token"},',
                '{"trait_type":"Minted At","value":"',
                _uint2str(metadata.mintedAt),
                '"},',
                '{"trait_type":"Token ID","value":"',
                _uint2str(tokenId),
                '"}',
                "]}"
            )
        );

        return
            string(
                abi.encodePacked(
                    "data:application/json;base64,",
                    _base64(bytes(json))
                )
            );
    }

    /**
     * @dev 获取总供应量
     */
    function totalSupply() external view returns (uint256) {
        return _nextTokenId - 1;
    }

    /**
     * @dev 禁用转账功能 - SBT不可转移
     * @notice 只允许铸造(from=0)和销毁(to=0)，禁止转账
     */
    function _update(
        address to,
        uint256 tokenId,
        address auth
    ) internal override returns (address) {
        // 先执行父合约的更新逻辑，获取原所有者
        address from = super._update(to, tokenId, auth);

        // 只在转账时revert（from和to都不为零地址）
        // 铸造(from=0)和销毁(to=0)是允许的
        if (from != address(0) && to != address(0)) {
            revert("SBT: soul bound tokens cannot be transferred");
        }

        return from;
    }

    /**
     * @dev 禁用授权功能 - SBT不可授权
     */
    function approve(address, uint256) public pure override {
        revert("SBT: approve is disabled for soul bound tokens");
    }

    /**
     * @dev 禁用批量授权功能 - SBT不可授权
     */
    function setApprovalForAll(address, bool) public pure override {
        revert("SBT: setApprovalForAll is disabled for soul bound tokens");
    }

    // ==================== 辅助函数 ====================

    /**
     * @dev uint转string
     */
    function _uint2str(uint256 _i) internal pure returns (string memory) {
        if (_i == 0) {
            return "0";
        }
        uint256 j = _i;
        uint256 len;
        while (j != 0) {
            len++;
            j /= 10;
        }
        bytes memory bstr = new bytes(len);
        uint256 k = len;
        while (_i != 0) {
            k = k - 1;
            uint8 temp = (48 + uint8(_i - (_i / 10) * 10));
            bytes1 b1 = bytes1(temp);
            bstr[k] = b1;
            _i /= 10;
        }
        return string(bstr);
    }

    /**
     * @dev base64编码
     */
    function _base64(bytes memory data) internal pure returns (string memory) {
        string
            memory table = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

        if (data.length == 0) return "";

        uint256 encodedLen = 4 * ((data.length + 2) / 3);
        string memory result = new string(encodedLen);

        assembly {
            let tablePtr := add(table, 1)
            let dataPtr := add(data, 0x20)
            let endPtr := add(dataPtr, mload(data))
            let resultPtr := add(result, 0x20)

            for {} lt(dataPtr, endPtr) {} {
                dataPtr := add(dataPtr, 3)
                let input := mload(dataPtr)

                mstore8(
                    resultPtr,
                    mload(add(tablePtr, and(shr(18, input), 0x3F)))
                )
                resultPtr := add(resultPtr, 1)
                mstore8(
                    resultPtr,
                    mload(add(tablePtr, and(shr(12, input), 0x3F)))
                )
                resultPtr := add(resultPtr, 1)
                mstore8(
                    resultPtr,
                    mload(add(tablePtr, and(shr(6, input), 0x3F)))
                )
                resultPtr := add(resultPtr, 1)
                mstore8(resultPtr, mload(add(tablePtr, and(input, 0x3F))))
                resultPtr := add(resultPtr, 1)
            }

            switch mod(mload(data), 3)
            case 1 {
                mstore8(sub(resultPtr, 2), 0x3d)
                mstore8(sub(resultPtr, 1), 0x3d)
            }
            case 2 {
                mstore8(sub(resultPtr, 1), 0x3d)
            }
        }

        return result;
    }
}
