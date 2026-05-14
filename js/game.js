'use strict';

// ==========================================================
// GAME.JS — ШАХМАТНАЯ ДОСКА, КЛАССИЧЕСКАЯ ИГРА И ПАЗЛЫ
// Комментарии показывают, за что отвечает каждый блок кода.
// ==========================================================

$(document).ready(function() {
    if ($('#myBoard').length === 0) return;

    var board = null;
    var game = new Chess();
    let isPuzzleMode = false; // Переключатель: играем классику или пазл
    let currentPuzzle = null;

    // ==========================================
    // СТАТУС ИГРЫ НА СТРАНИЦЕ
    // ==========================================
    // ==========================================
    const statusEls = {
        mode: $('#game-mode'),
        turn: $('#game-turn'),
        status: $('#game-status'),
        lastMove: $('#last-move')
    };

    function updateGameStatus(message, lastMoveText) {
        const turnText = game.turn() === 'w' ? 'White' : 'Black';
        let statusText = message || 'Game in progress';

        if (game.in_checkmate()) statusText = 'Checkmate';
        else if (game.in_stalemate()) statusText = 'Stalemate';
        else if (game.in_draw()) statusText = 'Draw';
        else if (game.in_check()) statusText = turnText + ' is in check';

        statusEls.mode.text(window.chatrakT ? window.chatrakT(isPuzzleMode ? 'Puzzle Mode' : 'Classic Game') : (isPuzzleMode ? 'Puzzle Mode' : 'Classic Game'));
        statusEls.turn.text(window.chatrakT ? window.chatrakT(turnText) : turnText);
        statusEls.status.text(window.chatrakT ? window.chatrakT(statusText) : statusText);
        if (lastMoveText) statusEls.lastMove.text(lastMoveText);
    }

    // ==========================================
    // БАЗА ЗАДАЧ (новые пазлы можно добавлять в этот массив)
    // ==========================================
    const puzzles = [
        {
            title: "Mate In 2",
            desc: "White to move and win. Find the brilliant queen sacrifice played by Mikhail Tal.",
            hint: "Hint: Look at the f7 square! The Queen is ready to strike.",
            fen: "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 1"
        },
        {
            title: "Mate In 1",
            desc: "White to move. The Black King is trapped. Find the classic 'Back Rank' checkmate.",
            hint: "Hint: Use your Rook to attack the 8th rank.",
            fen: "6k1/5ppp/8/8/8/8/8/4R1K1 w - - 0 1"
        },
        {
            title: "Mate In 1",
            desc: "Black to move. White's King is cornered. Deliver the final blow with your Queen!",
            hint: "Hint: Move the Queen closer to the White King.",
            fen: "1k6/1P6/2K5/8/8/8/8/6q1 b - - 0 1"
        }
    ];

    // ==========================================
    // СИЛЬНЫЙ AI ДЛЯ КЛАССИЧЕСКОЙ ИГРЫ
    // ==========================================
    // Компьютер теперь НЕ делает случайные ходы.
    // Он считает варианты через minimax + alpha-beta pruning.
    // Глубина 4 обычно уже выглядит намного сложнее для дипломного проекта.
    const AI_DEPTH = 4;
    const AI_COLOR = 'b';

    const pieceValues = {
        p: 100,
        n: 320,
        b: 330,
        r: 500,
        q: 900,
        k: 20000
    };

    // Piece-square tables: бонусы за хорошие клетки.
    // Это заставляет AI развивать фигуры, бороться за центр и беречь короля.
    const pst = {
        p: [
            0, 0, 0, 0, 0, 0, 0, 0,
            50, 50, 50, 50, 50, 50, 50, 50,
            10, 10, 20, 30, 30, 20, 10, 10,
            5, 5, 10, 25, 25, 10, 5, 5,
            0, 0, 0, 20, 20, 0, 0, 0,
            5, -5, -10, 0, 0, -10, -5, 5,
            5, 10, 10, -20, -20, 10, 10, 5,
            0, 0, 0, 0, 0, 0, 0, 0
        ],
        n: [
            -50, -40, -30, -30, -30, -30, -40, -50,
            -40, -20, 0, 5, 5, 0, -20, -40,
            -30, 5, 10, 15, 15, 10, 5, -30,
            -30, 0, 15, 20, 20, 15, 0, -30,
            -30, 5, 15, 20, 20, 15, 5, -30,
            -30, 0, 10, 15, 15, 10, 0, -30,
            -40, -20, 0, 0, 0, 0, -20, -40,
            -50, -40, -30, -30, -30, -30, -40, -50
        ],
        b: [
            -20, -10, -10, -10, -10, -10, -10, -20,
            -10, 5, 0, 0, 0, 0, 5, -10,
            -10, 10, 10, 10, 10, 10, 10, -10,
            -10, 0, 10, 10, 10, 10, 0, -10,
            -10, 5, 5, 10, 10, 5, 5, -10,
            -10, 0, 5, 10, 10, 5, 0, -10,
            -10, 0, 0, 0, 0, 0, 0, -10,
            -20, -10, -10, -10, -10, -10, -10, -20
        ],
        r: [
            0, 0, 0, 5, 5, 0, 0, 0,
            -5, 0, 0, 0, 0, 0, 0, -5,
            -5, 0, 0, 0, 0, 0, 0, -5,
            -5, 0, 0, 0, 0, 0, 0, -5,
            -5, 0, 0, 0, 0, 0, 0, -5,
            -5, 0, 0, 0, 0, 0, 0, -5,
            5, 10, 10, 10, 10, 10, 10, 5,
            0, 0, 0, 0, 0, 0, 0, 0
        ],
        q: [
            -20, -10, -10, -5, -5, -10, -10, -20,
            -10, 0, 0, 0, 0, 0, 0, -10,
            -10, 0, 5, 5, 5, 5, 0, -10,
            -5, 0, 5, 5, 5, 5, 0, -5,
            0, 0, 5, 5, 5, 5, 0, -5,
            -10, 5, 5, 5, 5, 5, 0, -10,
            -10, 0, 5, 0, 0, 0, 0, -10,
            -20, -10, -10, -5, -5, -10, -10, -20
        ],
        k: [
            20, 30, 10, 0, 0, 10, 30, 20,
            20, 20, 0, 0, 0, 0, 20, 20,
            -10, -20, -20, -20, -20, -20, -20, -10,
            -20, -30, -30, -40, -40, -30, -30, -20,
            -30, -40, -40, -50, -50, -40, -40, -30,
            -30, -40, -40, -50, -50, -40, -40, -30,
            -30, -40, -40, -50, -50, -40, -40, -30,
            -30, -40, -40, -50, -50, -40, -40, -30
        ]
    };

    function mirrorIndex(index) {
        const row = Math.floor(index / 8);
        const col = index % 8;
        return (7 - row) * 8 + col;
    }

    function evaluateBoard() {
        if (game.in_checkmate()) {
            // Если сейчас ход AI и он в мате — плохо. Если ход игрока и он в мате — отлично.
            return game.turn() === AI_COLOR ? -999999 : 999999;
        }
        if (game.in_draw() || game.in_stalemate() || game.in_threefold_repetition()) return 0;

        let score = 0;
        const boardState = game.board();

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = boardState[row][col];
                if (!piece) continue;

                const index = row * 8 + col;
                const base = pieceValues[piece.type] || 0;
                const table = pst[piece.type] || [];
                const tableBonus = piece.color === 'w'
                    ? (table[index] || 0)
                    : (table[mirrorIndex(index)] || 0);

                const value = base + tableBonus;
                score += piece.color === AI_COLOR ? value : -value;
            }
        }

        // Небольшой бонус за шах сопернику и мобильность.
        if (game.in_check()) {
            score += game.turn() === AI_COLOR ? -35 : 35;
        }

        return score;
    }

    function scoreMoveForOrdering(move) {
        let score = 0;
        if (move.flags && move.flags.indexOf('c') !== -1 && move.captured) {
            score += 10 * (pieceValues[move.captured] || 0) - (pieceValues[move.piece] || 0);
        }
        if (move.flags && move.flags.indexOf('p') !== -1) score += 850;
        if (move.san && move.san.indexOf('+') !== -1) score += 60;
        if (move.san && move.san.indexOf('#') !== -1) score += 99999;
        // Центр — хорошие ходы в дебюте и миттельшпиле.
        if (['d4', 'e4', 'd5', 'e5', 'c4', 'f4', 'c5', 'f5'].indexOf(move.to) !== -1) score += 20;
        return score;
    }

    function orderedMoves() {
        return game.moves({ verbose: true }).sort((a, b) => scoreMoveForOrdering(b) - scoreMoveForOrdering(a));
    }

    function minimax(depth, alpha, beta, isMaximizing) {
        if (depth === 0 || game.game_over()) {
            return evaluateBoard();
        }

        const moves = orderedMoves();

        if (isMaximizing) {
            let bestScore = -Infinity;
            for (let i = 0; i < moves.length; i++) {
                game.move(moves[i]);
                const score = minimax(depth - 1, alpha, beta, false);
                game.undo();
                bestScore = Math.max(bestScore, score);
                alpha = Math.max(alpha, score);
                if (beta <= alpha) break;
            }
            return bestScore;
        }

        let bestScore = Infinity;
        for (let i = 0; i < moves.length; i++) {
            game.move(moves[i]);
            const score = minimax(depth - 1, alpha, beta, true);
            game.undo();
            bestScore = Math.min(bestScore, score);
            beta = Math.min(beta, score);
            if (beta <= alpha) break;
        }
        return bestScore;
    }

    function getBestMove() {
        const moves = orderedMoves();
        if (moves.length === 0) return null;

        let bestMove = null;
        let bestScore = -Infinity;
        let alpha = -Infinity;
        const beta = Infinity;

        for (let i = 0; i < moves.length; i++) {
            const move = moves[i];
            game.move(move);
            const score = minimax(AI_DEPTH - 1, alpha, beta, false);
            game.undo();

            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }
            alpha = Math.max(alpha, bestScore);
        }

        return bestMove;
    }

    // Функция: компьютер делает сильный ход
    function makeComputerMove() {
        if (game.game_over()) {
            if (game.in_checkmate()) alert(window.chatrakT ? window.chatrakT("Мат! Отличная игра.") : "Мат! Отличная игра.");
            else if (game.in_draw() || game.in_stalemate()) alert(window.chatrakT ? window.chatrakT("Ничья!") : "Ничья!");
            return;
        }

        updateGameStatus('Computer is thinking...');

        window.setTimeout(function() {
            const bestMove = getBestMove();
            if (!bestMove) return;

            const systemMove = game.move(bestMove);
            board.position(game.fen());
            updateGameStatus('Computer answered', systemMove ? systemMove.san : '—');
        }, 150);
    }

    // Когда пользователь начинает тянуть фигуру
    function onDragStart(source, piece, position, orientation) {
        if (game.game_over()) return false;

        // В пазлах смотрим, чей ход по FEN. Если в классике - играем за белых.
        let turn = game.turn(); 
        if ((turn === 'w' && piece.search(/^b/) !== -1) || 
            (turn === 'b' && piece.search(/^w/) !== -1)) {
            return false;
        }
    }

    // Когда пользователь отпускает фигуру (сделал ход)
    function onDrop(source, target) {
        var move = game.move({ from: source, to: target, promotion: 'q' });

        if (move === null) return 'snapback';
        updateGameStatus('Move accepted', move.san);

        // Комментарий: в режиме пазла компьютер НЕ должен делать случайный ответ.
        // Если ход не решает задачу, возвращаем позицию назад и просим попробовать снова.
        if (isPuzzleMode) {
            if (game.in_checkmate()) {
                updateGameStatus('Puzzle solved', move.san);
                setTimeout(() => alert(window.chatrakT ? window.chatrakT("Brilliant! You solved the puzzle and delivered checkmate!") : "Brilliant! You solved the puzzle and delivered checkmate!"), 200);
                return;
            }

            game.undo();
            updateGameStatus('Try another move', move.san);
            setTimeout(() => board.position(game.fen()), 120);
            return 'snapback';
        }

        // В классической игре после хода пользователя компьютер считает лучший ход.
        window.setTimeout(makeComputerMove, 250);
    }

    function onSnapEnd() {
        board.position(game.fen());
    }

    var config = {
        draggable: true,           
        position: 'start', 
        pieceTheme: 'https://chessboardjs.com/img/chesspieces/wikipedia/{piece}.png',
        onDragStart: onDragStart,
        onDrop: onDrop,
        onSnapEnd: onSnapEnd
    };

    board = Chessboard('myBoard', config);

    // ==========================================
    // КНОПКИ УПРАВЛЕНИЯ
    // ==========================================

    // Кнопка: ЗАГРУЗИТЬ СЛУЧАЙНЫЙ ПАЗЛ
    $('#load-puzzle-btn').on('click', function() {
        const randomIdx = Math.floor(Math.random() * puzzles.length);
        const selectedPuzzle = puzzles[randomIdx];
        currentPuzzle = selectedPuzzle;

        // Меняем текст на странице
        $('#puzzle-title').text(window.chatrakT ? window.chatrakT(selectedPuzzle.title) : selectedPuzzle.title);
        $('#puzzle-desc').text(window.chatrakT ? window.chatrakT(selectedPuzzle.desc) : selectedPuzzle.desc);
        
        // Показываем кнопку подсказки и вешаем на нее актуальный текст
        $('#hint-puzzle-btn').show().off('click').on('click', () => alert(window.chatrakT ? window.chatrakT(selectedPuzzle.hint) : selectedPuzzle.hint));

        // Загружаем пазл на доску
        isPuzzleMode = true;
        game.load(selectedPuzzle.fen);
        
        // Если ход черных, переворачиваем доску для удобства
        if(game.turn() === 'b') {
            board.orientation('black');
        } else {
            board.orientation('white');
        }
        
        board.position(selectedPuzzle.fen);
        statusEls.lastMove.text('—');
        updateGameStatus('Find the best move');
    });

    // Кнопка: НОВАЯ КЛАССИЧЕСКАЯ ИГРА (Сброс)
    $('#restartBtn').off('click').on('click', function() {
        // 1. Выключаем режим пазла
        isPuzzleMode = false;
        
        // 2. Сбрасываем логику игры (правила)
        game.reset();
        
        // 3. Жестко сбрасываем визуальную доску (это 100% сработает)
        board.position('start');
        board.orientation('white'); 
        
        // 4. Возвращаем стандартные тексты
        currentPuzzle = null;
        $('#puzzle-title').text(window.chatrakT ? window.chatrakT('Classic Game') : 'Classic Game');
        $('#puzzle-desc').text(window.chatrakT ? window.chatrakT('Play a standard chess game against the computer.') : 'Play a standard chess game against the computer.');
        $('#hint-puzzle-btn').hide(); 
        statusEls.lastMove.text('—');
        updateGameStatus('Ready to play');
    });

    updateGameStatus('Ready to play');



    document.addEventListener('chatrak:languagechange', () => {
        if (currentPuzzle) {
            $('#puzzle-title').text(window.chatrakT ? window.chatrakT(currentPuzzle.title) : currentPuzzle.title);
            $('#puzzle-desc').text(window.chatrakT ? window.chatrakT(currentPuzzle.desc) : currentPuzzle.desc);
        } else {
            $('#puzzle-title').text(window.chatrakT ? window.chatrakT('Classic Game') : 'Classic Game');
            $('#puzzle-desc').text(window.chatrakT ? window.chatrakT('Play a standard chess game against the computer.') : 'Play a standard chess game against the computer.');
        }
        updateGameStatus();
    });

    // Если меняется размер окна, доска адаптируется под ширину экрана.
    $(window).on('resize', () => { if (board && board.resize) board.resize(); });
});