# Lightning Web Components Loan Calculator App 

This app makes it simple to add Loan Calculator & Amortization table to Salesforce ORG. The app is built with SalesforceDX using Lightning Web Components that only available from Spring 19 release with API version 45.00 and above.

## Installation Instructions

There are two ways to install LWC Loan Calculator App:

-   [Using Salesforce DX](#installing-permission-navigator-using-salesforce-dx): This is the recommended installation option. Use this option if you are a developer who may want to customize the app or components and may want to contribute to this project code. *To contribute a feature or fix and issue please submit a pull request for review.
-   [Using an Unlocked Package](#installing-permission-navigator-using-an-unlocked-package): This option allows anybody to install and use the Loan Calculator App or components without installing a local development environment.

## Installing Loan Calculator using Salesforce DX

1. Set up your environment. Follow the steps in the [Quick Start: Lightning Web Components](https://trailhead.salesforce.com/content/learn/projects/quick-start-lightning-web-components/) Trailhead project. The steps include:

    - Sign up for DEV org and enable Dev Hub
    - Install the Salesforce CLI
    - Install Visual Studio Code
    - Install the Visual Studio Code Salesforce extensions, including the Lightning Web Components extension

1. If you haven't already done so, authenticate with your DEV hub org and provide it with an alias, example (spring19hub):

    ```
    sfdx force:auth:web:login -d -a spring19hub
    ```

1. Clone the lwc-loan-calculator repository:

    ```
    git clone https://github.com/iandrosov/lwc-loan-calculator
    
    cd lwc-loan-calculator
    ```

1. Create a scratch org and provide it with an alias (**lwc-loan-calculator** in the command below):

    ```
    sfdx force:org:create -s -f config/project-scratch-def.json -a lwc-loan-calculator
    ```

1. Push the app to your scratch org:

    ```
    sfdx force:source:push
    ```

1. Open the scratch org:

    ```
    sfdx force:org:open
    ```
1. In the new scratch org permission sets assign Loan Calculator permission set to your system admin user account that grants access to the app and its tabs.
`sfdx force:user:permset:assign -n Loan_Calculator`


1. In App Launcher, select the **Loan Calculator** app.

## Installing Loan Calculator using an Unlocked Package

1. Open your existing ORG or [Sign up](https://developer.salesforce.com/signup) for a Developer org and enable My Domain, and deploy it to all users.

1. Click [this link](https://login.salesforce.com/packaging/installPackage.apexp?p0=04t0W0000015brkQAA) to install the unlocked package in your Target org. Intallation Key will be required to install this package `key: `. If installing on the ORG without user/password like Trailhead Playground or token based then use the `<org instance URL>/packaging/installPackage.apexp?p0=04t0W0000015brkQAA`


1. Select **Install for All Users**

1. Assign your user a permission set `Loan_Calculator` (This step is needed in case your user do not see the Calculator application in the App Launcher)

1. In App Launcher, select the **Loan Calculator** app.
## Issues
