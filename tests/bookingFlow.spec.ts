import { test, expect } from '@playwright/test';
import BookingPage from '../pageManager/booking.page';
import accountInfo from '../test-data/user-info.json';

const TEST_DATES = {
    checkIn: {
        month: 'September',
        option: 'Choose Monday, 22 September'
    },
    checkOut: {
        month: 'September', 
        option: 'Choose Wednesday, 24 September'
    }
};

test.describe('Hotel Booking Flow', () => {
    let bookingPage: BookingPage;

    //Prep to run before each test
    test.beforeEach(async ({ page }) => {
        await page.context().clearCookies();

        await test.step('Navigate to booking site', async () => {
            await page.goto('/');
        });
    });

    test('User is able to successfully book a room', async ({ page }) => {
        bookingPage = new BookingPage(page);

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

        //Calculate the stayDuration for price checking later
        const stayDuration = checkOutData.day - checkInData.day

        await test.step('Check room availability', async() => {
            await bookingPage.checkAvailabilityButton.click();
        })

        const { roomType, price } = await bookingPage.getRoomDetails();

        const expectedTotalPrice = price * stayDuration;
        
        await test.step('Select room and verify details', async() => {

            await bookingPage.firstRoom.locator('[href^="/reservation/"]').click();
            await expect(page.url()).toContain('reservation');

            const checkOutDetailsPage = await page.locator('h1').first().innerText();
            await expect(checkOutDetailsPage).toContain(roomType);
            await expect(page.locator('[class="rbc-calendar"]').first()).toBeVisible();

            const bookingDetails = await page.locator('.booking-card');
            const priceSummary = await bookingDetails.locator('.card-body').nth(1).locator('span').nth(1).innerText()
            const actualPrice = Number(priceSummary.replace(/\D+/g, ''))

            expect(actualPrice).toBe(expectedTotalPrice)
        })

        await test.step('Proceed to reservation form', async() => {
            await bookingPage.reservationButton.click()
        })

        await test.step('Validate form with invalid data', async () => {
            await test.step('Test blank fields and invalid email', async () => {
                await bookingPage.fillUserForm(accountInfo.bad_data_1);
                await bookingPage.validateFormErrors([
                    accountInfo.bad_data_1.error,
                    accountInfo.bad_data_1.error2,
                    accountInfo.bad_data_1.error3,
                    accountInfo.bad_data_1.error4
                ]);
            });

            await test.step('Test field length validation', async () => {
                await bookingPage.fillUserForm(accountInfo.bad_data_2);
                await bookingPage.validateFormErrors([
                    accountInfo.bad_data_2.error,
                    accountInfo.bad_data_2.error2
                ]);
            });
        });
        await test.step('Complete booking with valid data', async () => {
            await bookingPage.fillUserForm(accountInfo.good_data);
            await bookingPage.submitButton.click();

            await page.waitForLoadState('networkidle', {timeout:10000})
            // Verify booking confirmation
            const bookingConfirmation = page.locator('.card-body').nth(2).locator('.text-center');
            await page.waitForLoadState('networkidle', {timeout:10000})
            await expect(bookingConfirmation).toBeVisible();

            const bookedDates = await bookingConfirmation.innerText();
            const expectedDateRange = `${checkInData.formatted}-${checkOutData.formatted}`;
            await expect(bookedDates.trim()).toContain(expectedDateRange.trim());
        });

        // Close the page at the end
        await page.close();
    });

})  
