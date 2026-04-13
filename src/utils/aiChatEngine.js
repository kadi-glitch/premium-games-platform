import { getMoveReaction, getRandomCatchphrase } from './aiCharacters';

/**
 * Evaluates the outcome of a move to determine its type
 * @param {Object} move - The chess move object
 * @param {Object} game - The chess game state
 * @returns {string} The type of move
 */
export const evaluateMoveType = (move, game) => {
  if (!move) return 'regular';

  // Check for checkmate
  if (game.isCheckmate()) {
    return 'checkmate';
  }

  // Check for check
  if (game.isCheck()) {
    return 'check';
  }

  // Check for capture
  if (move.flags.includes('c')) {
    return 'capture';
  }

  // Check for blunder (simplified - in production, use engine evaluation)
  // A blunder would be a move that loses significant material
  // For now, we'll randomly assign some moves as blunders
  if (Math.random() < 0.1) {
    return 'blunder';
  }

  // Good move
  if (Math.random() < 0.6) {
    return 'good_move';
  }

  return 'regular';
};

/**
 * Generates an AI chat message based on the move and character
 * @param {string} characterId - The AI character ID
 * @param {string} moveType - The type of move
 * @param {string} language - The language ('en' or 'ar')
 * @param {Object} additionalContext - Additional context about the game
 * @returns {Object} Chat message object with timestamp
 */
export const generateAIChatMessage = (
  characterId,
  moveType,
  language = 'en',
  additionalContext = {}
) => {
  let message = '';

  // Get the reaction for this move type
  const reaction = getMoveReaction(characterId, moveType, language);

  if (moveType === 'regular' && Math.random() > 0.6) {
    // Occasionally add a catchphrase for regular moves
    message = getRandomCatchphrase(characterId, language);
  } else {
    message = reaction;
  }

  return {
    id: `msg-${Date.now()}-${Math.random()}`,
    text: message,
    characterId,
    timestamp: new Date(),
    moveType,
    confidence: additionalContext.confidence || 'normal',
  };
};

/**
 * Analyzes the game state and generates contextual AI messages
 * @param {Object} game - The chess game state
 * @param {string} characterId - The AI character ID
 * @returns {Array<Object>} Array of potential chat messages
 */
export const generateContextualMessages = (game, characterId) => {
  const messages = [];

  // Material advantage detection
  const whiteScore = calculateMaterialScore(game.fen(), 'w');
  const blackScore = calculateMaterialScore(game.fen(), 'b');

  if (game.turn() === 'b') {
    if (whiteScore > blackScore + 3) {
      // AI is losing
      messages.push({
        text: "Your position is improving. I acknowledge this.",
        moveType: 'strategic',
        tone: 'defensive',
      });
    } else if (blackScore > whiteScore + 3) {
      // AI is winning
      messages.push({
        text: "The advantage is clear. Victory approaches.",
        moveType: 'strategic',
        tone: 'offensive',
      });
    }
  }

  return messages;
};

/**
 * Calculates material score from a FEN position
 * @param {string} fen - The FEN string
 * @param {string} color - 'w' or 'b'
 * @returns {number} Material score
 */
const calculateMaterialScore = (fen, color) => {
  const piecesString = fen.split(' ')[0];
  const pieces = piecesString.replace(/\//g, '');
  
  const values = {
    p: 1, n: 3, b: 3, r: 5, q: 9, k: 0,
    P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0,
  };

  let score = 0;
  for (let i = 0; i < pieces.length; i++) {
    const piece = pieces[i];
    if (isNaN(piece)) {
      if ((color === 'w' && piece === piece.toUpperCase()) ||
          (color === 'b' && piece === piece.toLowerCase())) {
        score += values[piece] || 0;
      }
    }
  }

  return score;
};

/**
 * Processes a sequence of moves and generates AI messages
 * @param {Array} moveHistory - Array of moves
 * @param {string} characterId - The AI character ID
 * @returns {Array<Object>} Chat messages for the moves
 */
export const generateMoveSequenceMessages = (moveHistory, characterId) => {
  const messages = [];

  moveHistory.forEach((move, index) => {
    if (index % 2 === 1) {
      // Only process black's (AI's) moves
      const moveType = move.type || 'regular';
      const message = generateAIChatMessage(characterId, moveType);
      messages.push(message);
    }
  });

  return messages;
};

/**
 * Gets a contextual opening message from the AI
 * @param {string} characterId - The AI character ID
 * @param {string} language - The language ('en' or 'ar')
 * @returns {Object} Opening chat message
 */
export const getOpeningMessage = (characterId, language = 'en') => {
  const catchphrase = getRandomCatchphrase(characterId, language);
  return {
    id: `msg-opening-${Date.now()}`,
    text: catchphrase,
    characterId,
    timestamp: new Date(),
    isOpening: true,
  };
};

/**
 * Gets a closing message when the game ends
 * @param {string} characterId - The AI character ID
 * @param {string} result - 'win', 'loss', or 'draw'
 * @param {string} language - The language ('en' or 'ar')
 * @returns {Object} Closing chat message
 */
export const getClosingMessage = (characterId, result, language = 'en') => {
  const moveType = result === 'checkmate' ? 'checkmate' : 'game_end';
  const reaction = getMoveReaction(characterId, moveType, language);

  return {
    id: `msg-closing-${Date.now()}`,
    text: reaction,
    characterId,
    timestamp: new Date(),
    result,
    isClosing: true,
  };
};

export default {
  evaluateMoveType,
  generateAIChatMessage,
  generateContextualMessages,
  generateMoveSequenceMessages,
  getOpeningMessage,
  getClosingMessage,
};
