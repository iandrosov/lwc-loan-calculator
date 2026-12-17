# Lightning Web Components Loan Calculator App 

This app makes it simple to add Loan Calculator & Amortization table to Salesforce ORG. The app is built with SalesforceDX using Lightning Web Components.

## Installation Instructions

There are two ways to install LWC Loan Calculator App:

-   [Using Salesforce DX](#installing-loan-calculator-using-salesforce-dx): This is the recommended installation option. Use this option if you are a developer who may want to customize the app or components and may want to contribute to this project code. *To contribute a feature or fix and issue please submit a pull request for review.
-   [Using an Unlocked Package](#installing-loan-calculator-using-an-unlocked-package): This option allows anybody to install and use the Loan Calculator App or components without installing a local development environment.

## Installing Loan Calculator using Salesforce DX

1. Set up your environment. Follow the steps in the [Quick Start: Lightning Web Components](https://trailhead.salesforce.com/content/learn/projects/quick-start-lightning-web-components/) Trailhead project. The steps include:

    - Sign up for DEV org and enable Dev Hub
    - Install the [Salesforce CLI](https://developer.salesforce.com/tools/salesforcecli) (`sf` v2)
    - Install Visual Studio Code
    - Install the Visual Studio Code Salesforce extensions, including the Lightning Web Components extension

1. If you haven't already done so, authenticate with your DEV hub org and provide it with an alias, example (mydevhub):

    ```
    sf org login web --set-default-dev-hub --alias <mydevhub>
    ```

    Legacy (sfdx v7):

    ```
    sfdx force:auth:web:login -d -a <mydevhub>
    ```

1. Clone the lwc-loan-calculator repository:

    ```
    git clone https://github.com/iandrosov/lwc-loan-calculator
    
    cd lwc-loan-calculator
    ```

1. Create a scratch org and provide it with an alias (**lwc-loan-calculator** in the command below):

    ```
    sf org create scratch --set-default --definition-file config/project-scratch-def.json --alias lwc-loan-calculator
    ```

    Legacy (sfdx v7):

    ```
    sfdx force:org:create -s -f config/project-scratch-def.json -a lwc-loan-calculator
    ```

1. Push the app to your scratch org:

    ```
    sf project deploy start
    ```

    Legacy (sfdx v7):

    ```
    sfdx force:source:push
    ```

1. Open the scratch org:

    ```
    sf org open
    ```

    Legacy (sfdx v7):

    ```
    sfdx force:org:open
    ```

1. In the new scratch org permission sets assign Loan Calculator permission set to your system admin user account that grants access to the app and its tabs.

    ```
    sf org assign permset --name Loan_Calculator
    ```

    Legacy (sfdx v7):

    ```
    sfdx force:user:permset:assign -n Loan_Calculator
    ```


1. In App Launcher, select the **Loan Calculator** app.

## Installing Loan Calculator using an Unlocked Package

1. Open your existing ORG or [Sign up](https://developer.salesforce.com/signup) for a Developer org and enable My Domain, and deploy it to all users.

1. Click [this link](https://login.salesforce.com/packaging/installPackage.apexp?p0=04t3h000004pMEjAAM) to install the unlocked package in your Target org. If installing on the ORG like Trailhead Playground or token based then use the `<org instance URL>/packaging/installPackage.apexp?p0=04t3h000004pMEjAAM`

Install PKG URL 
`https://login.salesforce.com/packaging/installPackage.apexp?p0=04t3h000004pMEjAAM`

Or install with the Salesforce CLI:

```
sf package install --package 04t3h000004pMEjAAM --target-org <alias> --wait 10
```

1. Select **Install for All Users**

1. Assign your user a permission set `Loan_Calculator` (This step is needed in case your user do not see the Calculator application in the App Launcher)

1. In App Launcher, select the **Loan Calculator** app.
## Issues
```
Package Id                     0Ho3h0000004CHSCA2
Package Version Id
Subscriber Package Version Id
Tag                            Release 1.0.1
Branch
Created Date                   2021-03-30 16:47
Installation URL
=== Errors
(1) Loan_Calculator: In field: tab - no CustomTab named Loan_Calculator_Page found
(2) Test_Layout: Property 'mobileReady' not valid in version 50.0
(3) Admin: In field: tab - no CustomTab named Loan_Calculator_Page found
(4) Home_Page_Default: Property 'componentInstances' not valid in version 50.0
(5) Loan_Calculator_Page: Property 'componentInstances' not valid in version 50.0
(6) Test_Layout: Property 'componentInstances' not valid in version 50.0
(7) Loan_Calculator_Page: Property 'mobileReady' not valid in version 50.0
```
```
ID                             08c3h0000004CeNAAU
Status                         Success
Package Id                     0Ho3h0000004CHSCA2
Package Version Id             05i3h0000004CQOAA2
Subscriber Package Version Id  04t3h000004pMEjAAM
Tag                            Release 1.0.1
Branch
Created Date                   2021-03-30 16:52
Installation URL               https://login.salesforce.com/packaging/installPackage.apexp?p0=04t3h000004pMEjAAM
```