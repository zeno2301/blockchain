// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title Voting
 * @notice DApp для прозрачного голосования «За / Против».
 * Каждый адрес может проголосовать только один раз, результаты видны всем.
 */
contract Voting {
    /// @notice Адрес создателя контракта, которому разрешено управлять голосованием.
    address public immutable owner;

    /// @notice Тема голосования, задаётся при деплое.
    string public topic;

    /// @notice Флаг, определяющий, принимаются ли сейчас голоса.
    bool public votingOpen = true;

    /// @notice Количество голосов «За».
    uint256 public forVotes;

    /// @notice Количество голосов «Против».
    uint256 public againstVotes;

    /// @notice Признак того, что адрес уже использовал свой голос.
    mapping(address => bool) public hasVoted;

    /// @notice Событие ключевого действия — учёта голоса.
    event Voted(address indexed voter, bool support, uint256 forVotes, uint256 againstVotes);

    /// @notice Ограничение доступа: изменять состояние голосования может только создатель.
    modifier onlyOwner() {
        require(msg.sender == owner, "Voting: caller is not the owner");
        _;
    }

    constructor(string memory initialTopic) {
        require(bytes(initialTopic).length > 0, "Voting: topic is empty");
        owner = msg.sender;
        topic = initialTopic;
    }

    /**
     * @notice Записывает голос текущего адреса.
     * @param support true — «За», false — «Против».
     */
    function vote(bool support) external {
        require(votingOpen, "Voting: voting is closed");
        require(!hasVoted[msg.sender], "Voting: already voted");

        hasVoted[msg.sender] = true;

        if (support) {
            forVotes += 1;
        } else {
            againstVotes += 1;
        }

        emit Voted(msg.sender, support, forVotes, againstVotes);
    }

    /**
     * @notice Открывает или закрывает приём голосов.
     * @param open true — приём голосов открыт, false — закрыт.
     */
    function setVotingOpen(bool open) external onlyOwner {
        votingOpen = open;
    }

    /**
     * @notice Возвращает текущие результаты голосования.
     * @return votesFor количество голосов «За»
     * @return votesAgainst количество голосов «Против»
     * @return isOpen открыт ли приём голосов
     */
    function getResults() external view returns (uint256 votesFor, uint256 votesAgainst, bool isOpen) {
        return (forVotes, againstVotes, votingOpen);
    }

    /**
     * @notice Возвращает статус конкретного адреса.
     * @param voter адрес участника
     * @return alreadyVoted голосовал ли адрес
     * @return isOpen открыт ли приём голосов
     */
    function getStatus(address voter) external view returns (bool alreadyVoted, bool isOpen) {
        return (hasVoted[voter], votingOpen);
    }
}
