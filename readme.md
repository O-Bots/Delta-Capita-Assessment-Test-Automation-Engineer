## Hotel Booking Flow test

I started working out the functionality of the test (see below - "Code before refactoring"), getting the selectors and data needed correct before starting to refactor. I encountered an application error while running the tests, which I couldn't bypass, causing the test to fail between lines 103-105

```
Application error. a client-side exception has occurred while loading automationintesting.online
```

### Running test
You can run the tests using either of the scripts 
```bash
npm run test
npm run test:ui
```

## Code before refactoring

```javascript
await page.locator('.btn-primary.btn-lg').click();
const checkIn = await page.locator('.dateWrapper').first();
const checkOut = await page.locator('.dateWrapper').nth(1);
const checkAvailability = await page.locator('.btn-primary').filter({hasText: 'Check Availability'});
const rooms = await page.locator('.room-card');
  
await checkIn.click();
const checkInHeader = await page.getByRole('heading', { name: 'September' }).innerText();
const checkInDay = await page.getByRole('option', { name: 'Choose Monday, 22 September' }).innerText();
await page.getByRole('option', { name: 'Choose Monday, 22 September' }).click();
const [checkInMonth, checkInYear] = checkInHeader.split(" ")
const checkInMonthNewDate = new Date(`${Number(checkInYear)}, ${checkInMonth}, ${Number(checkInDay)}`)
const checkInMonthInt = checkInMonthNewDate.getMonth()+1
const checkInDate = `${checkInYear}-${checkInMonthInt}-${checkInDay}`  
```
## Code after refactoring

```javascript
//Click the "Book Now" button
await bookingPage.bookRoomButton.click();

//Function imported from class to handle choosing dates for checkin/checkout
const checkInData = await bookingPage.selectDate(
    bookingPage.checkInDatePicker,
    TEST_DATES.checkIn.month,
    TEST_DATES.checkIn.option
)

const checkOutData = await bookingPage.selectDate(
    bookingPage.checkOutDatePicker,
    TEST_DATES.checkOut.month,
    TEST_DATES.checkOut.option
)
```