# Crypto Tracker TODO

## Setup & Configuration
- [x] Research and integrate CoinGecko API for crypto data
- [x] Generate custom app logo and branding
- [x] Update app.config.ts with app name and logo
- [x] Configure theme colors for crypto app aesthetic

## Markets Screen (Home Tab)
- [x] Create Markets screen with cryptocurrency list
- [x] Implement search functionality for coins
- [x] Display coin icons, prices, and 24h changes
- [x] Add pull-to-refresh functionality
- [x] Implement auto-refresh every 30 seconds
- [x] Color-code price changes (green/red)
- [x] Add navigation to Coin Detail screen

## Coin Detail Screen
- [x] Create Coin Detail screen layout
- [x] Display large price and statistics
- [x] Implement interactive price chart component
- [x] Add time range selector (1D, 7D, 1M, 1Y, ALL)
- [x] Create "Add to Portfolio" button and modal
- [x] Show 24h high/low, market cap, volume

## Portfolio Screen
- [x] Create Portfolio tab screen
- [x] Display total portfolio value card
- [x] Calculate and show total profit/loss
- [x] List all holdings with current values
- [x] Implement add holding bottom sheet form
- [x] Add swipe-to-delete for holdings
- [x] Create empty state for no holdings
- [x] Store portfolio data in AsyncStorage
- [x] Calculate profit/loss for each holding

## Wallet Screen
- [ ] Create Wallet tab screen
- [ ] Implement "Connect Wallet" functionality
- [ ] Display wallet address with copy button
- [ ] Show wallet balance and token list
- [ ] Add disconnect wallet option
- [ ] Create wallet selection bottom sheet
- [ ] Integrate wallet balance fetching

## Settings Screen
- [x] Create Settings tab screen
- [x] Add theme toggle (Light/Dark/System)
- [x] Add currency preference selector
- [x] Add refresh interval setting
- [x] Display app version and about info

## UI Components
- [x] Create reusable CoinListItem component
- [x] Create PriceChart component
- [x] Create BottomSheet component
- [ ] Create StatCard component
- [x] Add proper icon mappings in icon-symbol.tsx

## Testing & Polish
- [ ] Test all user flows end-to-end
- [ ] Verify price updates work correctly
- [ ] Test portfolio calculations
- [ ] Ensure haptic feedback on interactions
- [ ] Test dark mode appearance
- [ ] Verify all navigation works

## AI Features
- [x] Create AI Chat screen for crypto questions and analysis
- [x] Implement AI-powered market insights on coin detail screen
- [ ] Add AI price analysis and predictions
- [x] Create AI assistant API integration with backend LLM
- [ ] Add chat history storage
- [ ] Implement streaming responses for AI chat
- [ ] Add AI-generated market summaries
