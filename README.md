# SharePoint Chat Agent Side Panel

This project delivers a SharePoint Framework (SPFx) Application Customizer that adds a slide-in chat panel to modern SharePoint pages. The extension is designed to work with OAuth-protected chat experiences (for example, Microsoft Copilot Studio agents) via the Bot Framework Web Chat components and the Microsoft 365 Agents SDK.

## Highlights
- Single sign-on flow that reuses the current SharePoint user session
- Responsive side panel with quick actions to reset a conversation or hide the chat
- Configuration-driven branding (header color, title text, typing indicators)
- Support for either Direct Connect URLs or environment/agent identifiers when using the Microsoft 365 Agents SDK

## Prerequisites
- Node.js 22.x and npm (SPFx 1.21.1 requirement)
- SharePoint Framework developer certificate trust (if running `gulp serve` locally)
- Permissions to create Azure Active Directory (Microsoft Entra ID) app registrations
- Access to a SharePoint Online tenant with an app catalog for deployment

## Setup

### 1. Register the client application
1. Open the Azure portal and navigate to **App registrations** → **New registration**.
2. Choose a descriptive name (for example, `SharePoint Chat Panel`).
3. Select **Accounts in this organization directory only**.
4. Add a **Single-page application** Redirect URI for each SharePoint site that will host the extension, plus `https://localhost:4321` if you plan to test locally.
5. Record the **Application (client) ID** and **Directory (tenant) ID** from the overview page.
6. Grant the delegated permission `CopilotStudio.Copilots.Invoke` from the **Power Platform API** (or the equivalent permission required by your chat provider) and consent if needed.

### 2. Gather agent connection details
Depending on your chat provider you will either need a Direct Connect URL or a combination of environment and agent identifiers. Capture the appropriate values now so they can be copied into the SharePoint assets later.

### 3. Configure the project
- Update `sharepoint/assets/elements.xml` with your IDs and URLs. The file ships with placeholders (`YOUR_APP_CLIENT_ID`, `YOUR_TENANT_ID`, and so on) so secrets are not checked in.
- If you plan to use the workbench for local testing, edit `config/serve.json` and point `pageUrl` to a SharePoint modern page you can access, leaving the remaining properties as placeholders until runtime.
- Optional: if you deploy assets to Azure Storage, populate `config/deploy-azure-storage.json` with the appropriate storage account values (it is empty by default).

### 4. Install dependencies
```bash
npm install
```

## Local development
```bash
# Trust the dev certificate if you have not already
gulp trust-dev-cert

# Bundle and host the extension locally without opening a browser
gulp serve --nobrowser
```

Construct a debug URL that targets your SharePoint page:
```
https://<tenant>.sharepoint.com/sites/<site>/SitePages/<page>.aspx?debugManifestsFile=https://localhost:4321/temp/manifests.js&loadSPFX=true&customActions={"4c6e29f2-7eee-4f9f-bbd2-20c8859d0ba2":{"location":"ClientSideExtension.ApplicationCustomizer","properties":{"appClientId":"<client-id>","tenantId":"<tenant-id>","directConnectUrl":"<direct-connect-url>","showTyping":true,"headerBackgroundColor":"white","agentTitle":"Chat Agent"}}}
```
Replace the placeholders with values from your tenant and agent configuration.

## Build and package for deployment
```bash
gulp clean
gulp build
gulp bundle --ship
gulp package-solution --ship
```
The SharePoint package (`.sppkg`) is emitted to `sharepoint/solution/` and is ignored by source control so you can regenerate it per environment.

## Deployment
Upload the generated `.sppkg` file to your SharePoint Online app catalog, approve pending permissions if prompted, and then add the extension to the desired site collections. Update the custom action properties (via `elements.xml` or tenant-scoped deployment) with production values before rolling out broadly.

## Keeping secrets out of the repo
- All configuration files contain placeholder text—never commit real app IDs, tenant IDs, or connection URLs.
- `.gitignore` excludes build artifacts, the `lib/` output folder, and packaged solutions so credentials cannot be embedded unintentionally.
- Regenerate the SharePoint package after injecting environment-specific settings during your release process.

## Useful references
- [SharePoint Framework documentation](https://learn.microsoft.com/sharepoint/dev/spfx/sharepoint-framework-overview)
- [Microsoft 365 Agents SDK](https://github.com/microsoft/Agents-for-js)
- [Bot Framework Web Chat](https://github.com/microsoft/BotFramework-WebChat)

## License
This project is licensed under the MIT License. See `LICENSE` for details.
