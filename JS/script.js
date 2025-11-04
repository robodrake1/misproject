// Simple Blackjack game implementation to power game.html
(() => {
	// Utility to create and shuffle deck
	function createDeck() {
		const suits = ['♠', '♥', '♦', '♣'];
		const ranks = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
		const deck = [];
		for (const s of suits) for (const r of ranks) deck.push({suit: s, rank: r});
		return deck;
	}

	function shuffle(deck) {
		for (let i = deck.length -1; i>0; i--) {
			const j = Math.floor(Math.random()*(i+1));
			[deck[i], deck[j]] = [deck[j], deck[i]];
		}
	}

	function valueOf(card) {
		if (card.rank === 'A') return 11;
		if (['J','Q','K'].includes(card.rank)) return 10;
		return parseInt(card.rank,10);
	}

	function handValue(hand) {
		let val = 0; let aces = 0;
		for (const c of hand) { val += valueOf(c); if (c.rank==='A') aces++; }
		while (val>21 && aces>0) { val-=10; aces--; }
		return val;
	}

	document.addEventListener('DOMContentLoaded', () => {
		const dealerCardsEl = document.getElementById('dealer-cards');
		const playerCardsEl = document.getElementById('player-cards');
		const dealerValueEl = document.getElementById('dealer-value');
		const playerValueEl = document.getElementById('player-value');
		const chipsEl = document.getElementById('chips');
		const currentBetEl = document.getElementById('current-bet');
		const messageEl = document.getElementById('message');
		const betRange = document.getElementById('betRange');
		const btnDeal = document.getElementById('btn-deal');
		const btnHit = document.getElementById('btn-hit');
		const btnStand = document.getElementById('btn-stand');
		const btnDouble = document.getElementById('btn-double');
		const btnNew = document.getElementById('btn-new');

		let deck = [];
		let player = [];
		let dealer = [];
		let chips = parseInt(chipsEl.textContent,10) || 1000;
		let currentBet = parseInt(betRange.value,10) || 25;

		function renderCard(card) {
			const el = document.createElement('div');
			el.className = 'card';
			el.textContent = card.rank + card.suit;
			return el;
		}

		function updateUI() {
			dealerCardsEl.innerHTML = '';
			playerCardsEl.innerHTML = '';
			for (const c of dealer) dealerCardsEl.appendChild(renderCard(c));
			for (const c of player) playerCardsEl.appendChild(renderCard(c));
			dealerValueEl.textContent = 'Value: ' + (dealer.length? handValue(dealer): '');
			playerValueEl.textContent = 'Value: ' + (player.length? handValue(player): '');
			chipsEl.textContent = chips;
			currentBetEl.textContent = currentBet;
		}

		function resetHands() { player=[]; dealer=[]; }

		function dealInitial() {
			resetHands();
			if (deck.length < 10) { deck = createDeck(); shuffle(deck); }
			// take bets
			currentBet = Math.min(currentBet, chips);
			chips -= currentBet;
			// two to player, two to dealer
			player.push(deck.pop()); dealer.push(deck.pop()); player.push(deck.pop()); dealer.push(deck.pop());
			updateUI();
			btnHit.disabled = false; btnStand.disabled = false; btnDeal.disabled = true; btnDouble.disabled = false;
			messageEl.textContent = '';
			if (handValue(player)===21) { stand(); }
		}

		function checkEnd() {
			const pv = handValue(player); const dv = handValue(dealer);
			if (pv>21) { messageEl.textContent = 'Player busts!'; btnHit.disabled = true; btnStand.disabled = true; btnDeal.disabled = false; }
		}

		function hit() { player.push(deck.pop()); updateUI(); checkEnd(); }

		function stand() {
			// dealer plays
			while (handValue(dealer) < 17) dealer.push(deck.pop());
			const pv = handValue(player); const dv = handValue(dealer);
			let result = '';
			if (pv>21) result = 'Lose';
			else if (dv>21 || pv>dv) { result = 'Win'; chips += currentBet*2; }
			else if (pv===dv) { result = 'Push'; chips += currentBet; }
			else result = 'Lose';
			messageEl.textContent = result;
			btnHit.disabled = true; btnStand.disabled = true; btnDeal.disabled = false; btnDouble.disabled = true;
			updateUI();
		}

		betRange.addEventListener('input', () => { currentBet = parseInt(betRange.value,10); currentBetEl.textContent = currentBet; });
		btnDeal.addEventListener('click', dealInitial);
		btnHit.addEventListener('click', hit);
		btnStand.addEventListener('click', stand);
		btnDouble.addEventListener('click', () => { if (chips>=currentBet) { chips -= currentBet; currentBet *= 2; player.push(deck.pop()); updateUI(); stand(); } });
			btnNew.addEventListener('click', () => {
				// Reset deck and hands, clear UI and reset controls.
				deck = createDeck();
				shuffle(deck);
				player = [];
				dealer = [];
				// Optionally reset chips to default; keep current chips but uncomment to reset:
				// chips = 1000;
				currentBet = 25;
				betRange.value = 25;
				messageEl.textContent = '';
				// Buttons: no active round until Deal is pressed
				btnHit.disabled = true;
				btnStand.disabled = true;
				btnDeal.disabled = false;
				btnDouble.disabled = true;
				updateUI();
			});

		// initialize deck and UI
		deck = createDeck(); shuffle(deck);
		updateUI();
	});
})();
