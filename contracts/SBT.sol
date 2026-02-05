// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title SBT (Soul Bound Token)
 * @dev 灵魂绑定代币合约，每个地址只能铸造一个SBT
 * @notice SBT一旦铸造就无法转移，代表用户的身份标识
 */
contract SBT is ERC721, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIds;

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
        require(bytes(name).length > 0, "Name cannot be empty");
        require(bytes(description).length > 0, "Description cannot be empty");
        require(_addressToTokenId[msg.sender] == 0, "Address already has SBT");

        _tokenIds.increment();
        uint256 tokenId = _tokenIds.current();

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
     * @dev 检查地址是否拥有SBT
     * @param owner 要检查的地址
     * @return 是否拥有SBT
     */
    function hasSBT(address owner) external view returns (bool) {
        return _addressToTokenId[owner] > 0;
    }

    /**
     * @dev 获取地址的SBT信息
     * @param owner 地址
     * @return name SBT名称
     * @return description SBT描述
     * @return image SBT图片URL
     * @return tokenId Token ID
     * @return owner SBT所有者
     * @return mintedAt 铸造时间
     */
    function getSBT(address owner) external view returns (
        string memory name,
        string memory description,
        string memory image,
        uint256 tokenId,
        address sbtOwner,
        uint256 mintedAt
    ) {
        tokenId = _addressToTokenId[owner];
        require(tokenId > 0, "Address does not have SBT");

        SBTMetadata memory metadata = _tokenMetadata[tokenId];
        return (
            metadata.name,
            metadata.description,
            metadata.image,
            tokenId,
            owner,
            metadata.mintedAt
        );
    }

    /**
     * @dev 获取Token URI
     * @param tokenId Token ID
     * @return Token URI
     */
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");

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
                '","attributes":[{"trait_type":"Type","value":"Soul Bound Token"},{"trait_type":"Minted At","value":"',
                _uint2str(metadata.mintedAt),
                '"}]}'
            )
        );

        return string(
            abi.encodePacked(
                "data:application/json;base64,",
                _base64(bytes(json))
            )
        );
    }

    /**
     * @dev 禁用转账功能 - SBT不可转移
     */
    function transferFrom(address, address, uint256) public pure override {
        revert("SBT: Soul bound tokens cannot be transferred");
    }

    /**
     * @dev 禁用安全转账功能 - SBT不可转移
     */
    function safeTransferFrom(address, address, uint256) public pure override {
        revert("SBT: Soul bound tokens cannot be transferred");
    }

    /**
     * @dev 禁用授权功能 - SBT不可授权
     */
    function approve(address, uint256) public pure override {
        revert("SBT: Soul bound tokens cannot be approved");
    }

    /**
     * @dev 禁用setApprovalForAll功能
     */
    function setApprovalForAll(address, bool) public pure override {
        revert("SBT: Soul bound tokens cannot be approved");
    }

    /**
     * @dev 获取总供应量
     */
    function totalSupply() external view returns (uint256) {
        return _tokenIds.current();
    }

    // 辅助函数：uint转string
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
            uint8 temp = (48 + uint8(_i - _i / 10 * 10));
            bytes1 b1 = bytes1(temp);
            bstr[k] = b1;
            _i /= 10;
        }
        return string(bstr);
    }

    // 辅助函数：base64编码
    function _base64(bytes memory data) internal pure returns (string memory) {
        string memory table = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
        
        if (data.length == 0) return "";
        
        string memory result = new string(4 * ((data.length + 2) / 3));
        assembly {
            let tablePtr := add(table, 1)
            let dataPtr := add(data, 0x20)
            let endPtr := add(dataPtr, mload(data))
            let resultPtr := add(result, 0x20)
            
            for {} lt(dataPtr, endPtr) {} {
                dataPtr := add(dataPtr, 3)
                let input := mload(dataPtr)
                
                mstore8(resultPtr, mload(add(tablePtr, and(shr(18, input), 0x3F))))
                resultPtr := add(resultPtr, 1)
                mstore8(resultPtr, mload(add(tablePtr, and(shr(12, input), 0x3F))))
                resultPtr := add(resultPtr, 1)
                mstore8(resultPtr, mload(add(tablePtr, and(shr(6, input), 0x3F))))
                resultPtr := add(resultPtr, 1)
                mstore8(resultPtr, mload(add(tablePtr, and(input, 0x3F))))
                resultPtr := add(resultPtr, 1)
            }
            
            switch mod(mload(data), 3)
            case 1 { mstore8(sub(resultPtr, 2), 0x3d) mstore8(sub(resultPtr, 1), 0x3d) }
            case 2 { mstore8(sub(resultPtr, 1), 0x3d) }
        }
        
        return result;
    }
}