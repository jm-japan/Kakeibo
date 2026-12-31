# Kakeibo 家計簿 for two

See where the money goes each month, split what you want to split, and keep a running balance. English and Japanese.
It uses the same Firebase project as Warikan, but its data is separate and needs a Google sign-in.

## Set up

1. **GitHub:** create a new public repository called `Kakeibo`, upload these files, then Settings > Pages > Deploy from a branch > `main`, `/(root)`.
2. **Firebase > Authentication:** click Get started, then Sign-in method > Google > Enable. Choose a support email and save.
3. **Firebase > Authentication > Settings > Authorized domains:** add your `NAME.github.io` address, without `https://` or the folder.
4. **Firebase > Firestore > Rules:** replace everything with `firestore.rules`, after putting your two Google addresses in place of `FIRST@gmail.com` and `SECOND@gmail.com`. Use lower case. Publish.
   Edit the addresses in the Firebase console, not in this repository, so they don't become public.
   The Warikan rules are included unchanged, so the trip app keeps working.
5. Open `https://NAME.github.io/Kakeibo/` in Chrome or Safari and sign in. The first person fills in Settings; the second person signs in, opens Settings and chooses whose phone it is.

## How it counts

- "Split it" uses the percentage on that expense. "Only" means the whole cost is that person's spending.
- If the other person paid, the balance goes up by your share. "Record a payment" brings it down.
- **Company paid it directly** (such as an employer's part of the rent): shown separately, never counted as your spending.
- **Claim it back**: you paid, a company refunds you. It isn't counted as your spending, but it stays on the company's balance until you tick it as reimbursed.
- **Top-ups** (charging Suica from a card, taking out cash) aren't spending. They appear on both statements.
- To check a statement: Balance > the card > enter the statement total > tick what you see. A card's closing day decides which entries belong to it.
- PayPal: if it takes the money from a card, record the card, because that is where the charge appears.
- Monthly bills are entered when either of you opens the app on or after the due day.
- Both of you can see every entry, including the ones marked for one person only.

`money.js` has all the calculations.
