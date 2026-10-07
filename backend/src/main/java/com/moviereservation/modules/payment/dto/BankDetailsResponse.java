package com.moviereservation.modules.payment.dto;

public class BankDetailsResponse {
    private String bankName;
    private String accountName;
    private String accountNumber;
    private String branch;
    private String swiftCode;
    private String instructions;

    public BankDetailsResponse() {}

    public BankDetailsResponse(String bankName, String accountName, String accountNumber,
                               String branch, String swiftCode, String instructions) {
        this.bankName = bankName;
        this.accountName = accountName;
        this.accountNumber = accountNumber;
        this.branch = branch;
        this.swiftCode = swiftCode;
        this.instructions = instructions;
    }

    public String getBankName() { return bankName; }
    public void setBankName(String bankName) { this.bankName = bankName; }

    public String getAccountName() { return accountName; }
    public void setAccountName(String accountName) { this.accountName = accountName; }

    public String getAccountNumber() { return accountNumber; }
    public void setAccountNumber(String accountNumber) { this.accountNumber = accountNumber; }

    public String getBranch() { return branch; }
    public void setBranch(String branch) { this.branch = branch; }

    public String getSwiftCode() { return swiftCode; }
    public void setSwiftCode(String swiftCode) { this.swiftCode = swiftCode; }

    public String getInstructions() { return instructions; }
    public void setInstructions(String instructions) { this.instructions = instructions; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private String bankName;
        private String accountName;
        private String accountNumber;
        private String branch;
        private String swiftCode;
        private String instructions;

        public Builder bankName(String bankName) { this.bankName = bankName; return this; }
        public Builder accountName(String accountName) { this.accountName = accountName; return this; }
        public Builder accountNumber(String accountNumber) { this.accountNumber = accountNumber; return this; }
        public Builder branch(String branch) { this.branch = branch; return this; }
        public Builder swiftCode(String swiftCode) { this.swiftCode = swiftCode; return this; }
        public Builder instructions(String instructions) { this.instructions = instructions; return this; }

        public BankDetailsResponse build() {
            return new BankDetailsResponse(bankName, accountName, accountNumber, branch, swiftCode, instructions);
        }
    }
}
