import { expect } from "@playwright/test";

export default class BookingPage {
    constructor(private page: any){}

    //Selectors
    get bookRoomButton() { return this.page.locator('.btn-primary.btn-lg'); }
    get checkInDatePicker() { return this.page.locator('.dateWrapper').first(); }
    get checkOutDatePicker() { return this.page.locator('.dateWrapper').nth(1); }
    get checkAvailabilityButton() { return this.page.locator('.btn-primary').filter({hasText: 'Check Availability'}); }
    get roomCards() { return this.page.locator('.room-card'); }
    get firstRoom() { return this.roomCards.first(); }
    get reservationButton() { return this.page.locator('#doReservation'); }
    get submitButton() { return this.page.locator('.btn-primary'); }

    // Form fields
    get firstNameField() { return this.page.getByPlaceholder('Firstname'); }
    get lastNameField() { return this.page.getByPlaceholder('Lastname'); }
    get emailField() { return this.page.getByPlaceholder('Email'); }
    get phoneField() { return this.page.getByPlaceholder('Phone'); }

    async selectDate(datePickerElement: any, monthName: string, dayOption: string) {
        await datePickerElement.click();
        
        const monthHeader = await this.page.getByRole('heading', { name: monthName }).innerText();
        await this.page.getByRole('option', { name: dayOption }).click();
        
        // Extract day number from the option text (e.g., "Choose Monday, 22 September" -> "22")
        const dayNumber = dayOption.match(/\d+/)?.[0] || '1';
        const [month, year] = monthHeader.split(" ");
        
        // Use proper date parsing
        const date = new Date(`${month} ${dayNumber}, ${year}`);
        
        return {
        formatted: date.toISOString().split('T')[0], // YYYY-MM-DD format
        day: date.getDate(),
        month: date.getMonth() + 1,
        year: date.getFullYear(),
        date: date
        };
    }

    async getRoomDetails() {
        const roomType = await this.firstRoom.locator('.card-title').innerText();
        const footerInfo = await this.firstRoom.locator('.card-footer').first().innerText();
        // More robust price extraction
        const priceMatch = footerInfo.match(/£?(\d+)/);
        const price = priceMatch ? Number(priceMatch[1]) : 0;
        
        return { roomType, price };
    }

    async fillUserForm(userData: any) {
        await this.firstNameField.fill(userData.first_name);
        await this.lastNameField.fill(userData.last_name);
        await this.emailField.fill(userData.email);
        await this.phoneField.fill(userData.phone);
    }

    async validateFormErrors(expectedErrors: string[]) {
        await this.submitButton.click();
        const alertText = await this.page.locator('.alert').innerText();
        
        for (const error of expectedErrors) {
        await expect(alertText).toContain(error);
        }
    }
}