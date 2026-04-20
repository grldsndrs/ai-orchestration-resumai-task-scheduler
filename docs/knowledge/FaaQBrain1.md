

# SOURCE: https://learn.microsoft.com/en-us/graph/api/resources/mail-api-overview?view=graph-rest-1.0
---
Title: Use the Outlook mail REST API - Microsoft Graph v1.0

URL Source: https://learn.microsoft.com/en-us/graph/api/resources/mail-api-overview?view=graph-rest-1.0

Markdown Content:
Microsoft Graph lets your app get authorized access to a user's Outlook mail data in a personal or organization account. With the appropriate delegated or application [mail permissions](https://learn.microsoft.com/en-us/graph/permissions-reference#mail-permissions), your app can access the mail data of the signed-in user or any user in a tenant. For more information on access tokens, app registration, and delegated and application permissions, see [Authentication and authorization basics](https://learn.microsoft.com/en-us/graph/auth/auth-concepts).

The Microsoft Graph API supports accessing data in users' _primary_ mailboxes and in [shared mailboxes](https://support.office.com/article/open-and-use-a-shared-mailbox-in-outlook-d94a8e9e-21f1-4240-808b-de9c9c088afd). The data can be calendar, mail, or personal contacts stored in a mailbox in the cloud on Exchange Online as part of Microsoft 365, or on Exchange on-premises in a [hybrid deployment](https://learn.microsoft.com/en-us/graph/hybrid-rest-support).

The API does _not_ support accessing in-place archive mailboxes, not [on Exchange Online](https://learn.microsoft.com/en-us/microsoft-365/compliance/enable-archive-mailboxes) nor [on Exchange Server](https://learn.microsoft.com/en-us/Exchange/policy-and-compliance/in-place-archiving/in-place-archiving?view=exchserver-2019&preserve-view=true).

Mail API requests are performed on behalf of a [user](https://learn.microsoft.com/en-us/graph/api/resources/user?view=graph-rest-1.0) which can be identified by the user's **id** property (a unique GUID), email address, or the `me` shortcut alias for the signed-in user.

Email messages are represented by the [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0) resource and organized in a [mailFolder](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0). Messages and mail folders are identified by their **id** property, obtainable from `GET` operations.

Important

In general, do not assume that **message** and **mailfolder** IDs are unique and always remain the same within a mailbox. They might change after certain actions such as copy or move. You can choose to use [immutable IDs](https://learn.microsoft.com/en-us/graph/outlook-immutable-id) to retain the same ID as long as the message remains in the same mailbox, _with the exception of sending a draft message, and a few other scenarios_. See [lifetime of immutable IDs](https://learn.microsoft.com/en-us/graph/outlook-immutable-id#lifetime-of-immutable-ids) for details.

Message bodies can be in HTML or text format.

You can use well-known folder names such as `Inbox`, `Drafts`, `SentItems`, or `DeletedItems` to identify certain mail folders that exist by default for all users. For a list of supported well-known folder names, see [mailFolder resource type](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0).

For example, you can get messages in the Outlook **Sent Items** folder of the signed-in user, without first getting the folder ID:

```
GET /me/mailFolders('SentItems')/messages?$select=sender,subject
```

The **message** resource exposes properties such as **categories**, **conversationId**, **flag**, and **importance** that correspond to features available in the UI, allowing apps to automate or integrate with the built-in Outlook user experience.

The Microsoft Graph API also provides methods and actions that support common use cases of messages.

| Use cases | REST resources | See also |
| --- | --- | --- |
| **User-centric actions** |  |  |
| Draft, read, reply, forward, send, update, or delete messages | [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0) | [Methods of message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0#methods) |
| Delegate another user to send messages on behalf of the mailbox owner | [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0) | Setting the **from** and **sender** properties in a [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0) |
| Let user view more important messages first | [inferenceClassificationOverride](https://learn.microsoft.com/en-us/graph/api/resources/inferenceclassificationoverride?view=graph-rest-1.0) | [Focused Inbox](https://learn.microsoft.com/en-us/graph/api/resources/manage-focused-inbox?view=graph-rest-1.0) |
| Query for messages and get them in a search folder | [mailSearchFolder](https://learn.microsoft.com/en-us/graph/api/resources/mailsearchfolder?view=graph-rest-1.0) | [Methods of mailSearchFolder](https://learn.microsoft.com/en-us/graph/api/resources/mailsearchfolder?view=graph-rest-1.0#methods) |
| Get the MIME content of a message or message attachment | [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0) | [Get MIME content](https://learn.microsoft.com/en-us/graph/outlook-get-mime-message) |
| Send messages with MIME content | [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0) | [Send MIME content](https://learn.microsoft.com/en-us/graph/outlook-send-mime-message) |
| Add, get, or delete attachments of a message | [attachment](https://learn.microsoft.com/en-us/graph/api/resources/attachment?view=graph-rest-1.0), [fileAttachment](https://learn.microsoft.com/en-us/graph/api/resources/fileattachment?view=graph-rest-1.0), [itemAttachment](https://learn.microsoft.com/en-us/graph/api/resources/itemattachment?view=graph-rest-1.0), [referenceAttachment](https://learn.microsoft.com/en-us/graph/api/resources/referenceattachment?view=graph-rest-1.0), [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0) | [Methods of attachment](https://learn.microsoft.com/en-us/graph/api/resources/attachment?view=graph-rest-1.0#methods) |
| Get language and time zone choices for a user | [localeInfo](https://learn.microsoft.com/en-us/graph/api/resources/localeinfo?view=graph-rest-1.0), [timeZoneInformation](https://learn.microsoft.com/en-us/graph/api/resources/timezoneinformation?view=graph-rest-1.0) | [supportedLanguages](https://learn.microsoft.com/en-us/graph/api/outlookuser-supportedlanguages?view=graph-rest-1.0), [supportedTimeZones](https://learn.microsoft.com/en-us/graph/api/outlookuser-supportedtimezones?view=graph-rest-1.0) |
| Get or update a user's automatic reply, locale, time zone, or working hours | [mailboxSettings](https://learn.microsoft.com/en-us/graph/api/resources/mailboxsettings?view=graph-rest-1.0), [automaticRepliesSetting](https://learn.microsoft.com/en-us/graph/api/resources/automaticrepliessetting?view=graph-rest-1.0), [localeInfo](https://learn.microsoft.com/en-us/graph/api/resources/localeinfo?view=graph-rest-1.0), [workingHours](https://learn.microsoft.com/en-us/graph/api/resources/workinghours?view=graph-rest-1.0) | [Get user's mailbox settings](https://learn.microsoft.com/en-us/graph/api/user-get-mailboxsettings?view=graph-rest-1.0), [Update user's mailbox settings](https://learn.microsoft.com/en-us/graph/api/user-update-mailboxsettings?view=graph-rest-1.0) |
| Get MailTips of other recipients' special status, such as out-of-office | [user](https://learn.microsoft.com/en-us/graph/api/resources/user?view=graph-rest-1.0), [mailTips](https://learn.microsoft.com/en-us/graph/api/resources/mailtips?view=graph-rest-1.0) | [Get MailTips](https://learn.microsoft.com/en-us/graph/api/user-getmailtips?view=graph-rest-1.0) |
| **Mail and folder management** |  |  |
| Organize messages in a mail folder hierarchy | [mailFolder](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0) | [Methods of mailFolder](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0#methods) |
| Categorize messages | [outlookCategory](https://learn.microsoft.com/en-us/graph/api/resources/outlookcategory?view=graph-rest-1.0) | [Methods of outlookCategory](https://learn.microsoft.com/en-us/graph/api/resources/outlookcategory?view=graph-rest-1.0#methods) |
| Use Inbox rules to automate actions such as forwarding specific incoming messages | [messageRule](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0) | [Methods of messageRule](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0#methods) |
| Get Internet message headers of a message | [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0) | [Get the **internetMessageHeaders** property of a message](https://learn.microsoft.com/en-us/graph/api/message-get?view=graph-rest-1.0#example-2-get-internet-message-headers). |
| Search and filter messages | [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0) | [Query parameters](https://learn.microsoft.com/en-us/graph/query-parameters) |
| Get notified of changes to messages in a folder | [subscription](https://learn.microsoft.com/en-us/graph/api/resources/subscription?view=graph-rest-1.0) | [Working with webhooks in Microsoft Graph](https://learn.microsoft.com/en-us/graph/api/resources/change-notifications-api-overview?view=graph-rest-1.0) |
| Synchronize messages or mail folder hierarchy | [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0) | [Get incremental changes to messages in a folder](https://learn.microsoft.com/en-us/graph/delta-query-messages) |
| Trace messages through the Exchange Online organization | [messageTrace](https://learn.microsoft.com/en-us/graph/api/resources/exchangemessagetrace?view=graph-rest-1.0) | [Methods of messageTrace](https://learn.microsoft.com/en-us/graph/api/resources/exchangemessagetrace?view=graph-rest-1.0#methods) |
| **App development** |  |  |
| Add custom app data as Internet message headers of a message | [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0) | Add custom data to the **internetMessageHeaders** property of the message. |
| Add custom app data to a message by using extensions | [openTypeExtension](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0), [schemaExtension](https://learn.microsoft.com/en-us/graph/api/resources/schemaextension?view=graph-rest-1.0) | [Add custom data to resources using extensions](https://learn.microsoft.com/en-us/graph/extensibility-overview) |
| Access custom data for under-exposed Outlook MAPI properties | [singleValueLegacyExtendedProperty](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0), [multiValueLegacyExtendedProperty](https://learn.microsoft.com/en-us/graph/api/resources/multivaluelegacyextendedproperty?view=graph-rest-1.0) | [Outlook extended properties overview](https://learn.microsoft.com/en-us/graph/api/resources/extended-properties-overview?view=graph-rest-1.0) |

The mail API can open up new ways for you to engage with users:

*   [Outlook mail API overview](https://learn.microsoft.com/en-us/graph/outlook-mail-concept-overview)
*   Drill down on the [methods](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0#methods), [properties](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0#properties), and [relationships](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0#relationships) of the [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0) and [mailFolder](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0) resources.
*   Try the API in the [Graph Explorer](https://developer.microsoft.com/graph/graph-explorer).




# SOURCE: https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0
---
Title: Create child folder - Microsoft Graph v1.0

URL Source: https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0

Published Time: Wed, 23 Jul 2025 10:08:06 GMT

Markdown Content:
Create child folder - Microsoft Graph v1.0 | Microsoft Learn
===============

[Skip to main content](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#main)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#)

Microsoft Build 2026
--------------------

June 2-3, 2026

Go deep on real code and real systems in San Francisco and online

[Learn more](https://aka.ms/MSBuild_FY26_BN_MSLearn_Hero)

Dismiss alert

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#)

![Image 1](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0)

![Image 2](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#)

![Image 3](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0)

![Image 4](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#)

[Microsoft Graph](https://learn.microsoft.com/en-us/graph/)
*   [Guides](https://learn.microsoft.com/en-us/graph/overview)
*   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
*   Resources
    *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
    *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
    *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
    *   [Community calls](https://aka.ms/M365DevCalls)
    *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
    *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
    *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
    *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
    *   [Support](https://developer.microsoft.com/en-us/graph/support)
    *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
    *   Developer program
        *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
        *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
        *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
        *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

*   More
    *   [Guides](https://learn.microsoft.com/en-us/graph/overview)
    *   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
    *   Resources
        *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
        *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
        *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
        *   [Community calls](https://aka.ms/M365DevCalls)
        *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
        *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
        *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
        *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
        *   [Support](https://developer.microsoft.com/en-us/graph/support)
        *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
        *   Developer program
            *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
            *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
            *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
            *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

[Download SDKs](https://learn.microsoft.com/graph/sdks/sdks-overview)[Open Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer)

Version Microsoft Graph REST API v1.0
*   [1.0](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0)
*   [beta](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-beta)

Search 

 Suggestions will filter as you type 

*   [Overview of Microsoft Graph](https://learn.microsoft.com/en-us/graph/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [What's new](https://learn.microsoft.com/en-us/graph/whats-new-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [API changelog](https://developer.microsoft.com/en-us/graph/changelog)
*   [Quick start](https://developer.microsoft.com/en-us/graph/quick-start)
*   [Authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference?view=graph-rest-1.0)
*   [Use the API](https://learn.microsoft.com/en-us/graph/use-the-api?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use SDKs](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use the toolkit](https://learn.microsoft.com/en-us/graph/toolkit/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Deploy with Bicep](https://learn.microsoft.com/en-us/graph/templates?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Known issues](https://developer.microsoft.com/graph/known-issues)
*   [Errors](https://learn.microsoft.com/en-us/graph/errors?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   API v1.0 reference
    *   [Overview](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0&preserve-view=true)
    *   Users
    *   Groups
    *   Applications
    *   Agents
    *   Backup storage
    *   Calendars
    *   Change notifications
    *   Compliance
    *   Cross-device experiences
    *   Customer booking
    *   Device and app management
    *   Education
    *   Employee experience
    *   Extensions
    *   External data connections
    *   Files
    *   Identity and access
    *   Mail
        *   [Overview](https://learn.microsoft.com/en-us/graph/api/resources/mail-api-overview?view=graph-rest-1.0)
        *   Message
        *   Attachment
        *   Outlook category
        *   Mail folder
            *   [Mail folder](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0)
            *   [List mail search folders](https://learn.microsoft.com/en-us/graph/api/user-list-mailfolders?view=graph-rest-1.0)
            *   [Get mail search folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-get?view=graph-rest-1.0)
            *   [Create mail folder](https://learn.microsoft.com/en-us/graph/api/user-post-mailfolders?view=graph-rest-1.0)
            *   [List child folders](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0)
            *   [Create child folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0)
            *   [Create message in folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-messages?view=graph-rest-1.0)
            *   [List messages in folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0)
            *   [Update mail folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-update?view=graph-rest-1.0)
            *   [Delete mail search folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-delete?view=graph-rest-1.0)
            *   [Copy mail folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-copy?view=graph-rest-1.0)
            *   [Get mail folder delta](https://learn.microsoft.com/en-us/graph/api/mailfolder-delta?view=graph-rest-1.0)
            *   [Move mail folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-move?view=graph-rest-1.0)
            *   [Permanently delete](https://learn.microsoft.com/en-us/graph/api/mailfolder-permanentdelete?view=graph-rest-1.0)
            *   Extended properties

        *   Mail search folder
        *   Message rule
        *   Message trace
        *   Focused Inbox
        *   Extended properties

    *   Notes
    *   People and workplace intelligence
    *   Personal contacts
    *   Reports
    *   Partner billing reports
    *   Search
    *   Security
    *   Sites and lists
    *   Tasks and plans
    *   Teamwork and communications
    *   To-do tasks
    *   Workbooks and charts

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

Ask Learn Ask Learn Focus mode

Table of contents[Read in English](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0&tabs=http)Add to Collections Add to plan[Edit](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/v1.0/api/mailfolder-post-childfolders.md)

* * *

#### Share via

[Facebook](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmailfolder-post-childfolders%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dfacebook)[x.com](https://twitter.com/intent/tweet?original_referer=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmailfolder-post-childfolders%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dtwitter&tw_p=tweetbutton&url=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmailfolder-post-childfolders%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dtwitter)[LinkedIn](https://www.linkedin.com/feed/?shareActive=true&text=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmailfolder-post-childfolders%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dlinkedin)[Email](mailto:?subject=%5BShared%20Article%5D%20Create%20child%20folder%20-%20Microsoft%20Graph%20v1.0%20%7C%20Microsoft%20Learn&body=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmailfolder-post-childfolders%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Demail)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#) or [changing directories](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0).

Create child folder
===================

Feedback

 Summarize this article for me 

In this article
---------------

1.   [Permissions](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#permissions)
2.   [HTTP request](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#http-request)
3.   [Request headers](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#request-headers)
4.   [Request body](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#request-body)
5.   [Response](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#response)
6.   [Example](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#example)

Show 2 more

Namespace: microsoft.graph

Use this API to create a new child [mailFolder](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0).

If you intend a new folder to be hidden, you must set the **isHidden** property to `true` on creation.

This API is available in the following [national cloud deployments](https://learn.microsoft.com/en-us/graph/deployments).

Expand table

| Global service | US Government L4 | US Government L5 (DOD) | China operated by 21Vianet |
| --- | --- | --- | --- |
| ✅ | ✅ | ✅ | ✅ |

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#permissions)
Permissions
-----------

Choose the permission or permissions marked as least privileged for this API. Use a higher privileged permission or permissions [only if your app requires it](https://learn.microsoft.com/en-us/graph/permissions-overview#best-practices-for-using-microsoft-graph-permissions). For details about delegated and application permissions, see [Permission types](https://learn.microsoft.com/en-us/graph/permissions-overview#permission-types). To learn more about these permissions, see the [permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference).

Expand table

| Permission type | Least privileged permissions | Higher privileged permissions |
| --- | --- | --- |
| Delegated (work or school account) | Mail.ReadWrite | Not available. |
| Delegated (personal Microsoft account) | Mail.ReadWrite | Not available. |
| Application | Mail.ReadWrite | Not available. |

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#http-request)
HTTP request
------------

 HTTP 

Copy

```http
POST /me/mailFolders/{id}/childFolders
POST /users/{id | userPrincipalName}/mailFolders/{id}/childFolders
```

Specify the parent folder in the query URL as a folder ID, or a well-known folder name. For a list of supported well-known folder names, see [mailFolder resource type](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0).

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#request-headers)
Request headers
---------------

Expand table

| Header | Value |
| --- | --- |
| Authorization | `Bearer {token}`. Required. |
| Content-Type | `application/json`. Required. |

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#request-body)
Request body
------------

In the request body, provide a JSON object with the following parameters. **displayName** and **isHidden** are the only writable property for a [mailFolder](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0) object.

Expand table

| Parameter | Type | Description |
| --- | --- | --- |
| displayName | String | The display name of the new folder. |
| isHidden | Boolean | Indicates whether the new folder is hidden. The default value is `false`. Setting the property is optional. Once set, you cannot update this property. See more information in [Hidden mail folders](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0#hidden-mail-folders) |

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#response)
Response
--------

If successful, this method returns `201 Created` response code and a [mailFolder](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0) resource in the response body.

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#example)
Example
-------

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#request)
##### Request

The following example shows a request.

*   [HTTP](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#tabpanel_1_http)
*   [C#](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#tabpanel_1_csharp)
*   [Go](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#tabpanel_1_go)
*   [Java](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#tabpanel_1_java)
*   [JavaScript](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#tabpanel_1_javascript)
*   [PHP](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#tabpanel_1_php)
*   [PowerShell](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#tabpanel_1_powershell)
*   [Python](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#tabpanel_1_python)

 HTTP 

Copy

```http
POST https://graph.microsoft.com/v1.0/me/mailFolders/{id}/childFolders
Content-type: application/json

{
  "displayName": "displayName-value",
  "isHidden": true
}
```

 C# 

Copy

```csharp
// Code snippets are only available for the latest version. Current version is 5.x

// Dependencies
using Microsoft.Graph.Models;

var requestBody = new MailFolder
{
	DisplayName = "displayName-value",
	IsHidden = true,
};

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=csharp
var result = await graphClient.Me.MailFolders["{mailFolder-id}"].ChildFolders.PostAsync(requestBody);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Go 

Copy

```go
// Code snippets are only available for the latest major version. Current major version is $v1.*

// Dependencies
import (
	  "context"
	  msgraphsdk "github.com/microsoftgraph/msgraph-sdk-go"
	  graphmodels "github.com/microsoftgraph/msgraph-sdk-go/models"
	  //other-imports
)

requestBody := graphmodels.NewMailFolder()
displayName := "displayName-value"
requestBody.SetDisplayName(&displayName) 
isHidden := true
requestBody.SetIsHidden(&isHidden) 

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=go
childFolders, err := graphClient.Me().MailFolders().ByMailFolderId("mailFolder-id").ChildFolders().Post(context.Background(), requestBody, nil)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Java 

Copy

```java
// Code snippets are only available for the latest version. Current version is 6.x

GraphServiceClient graphClient = new GraphServiceClient(requestAdapter);

MailFolder mailFolder = new MailFolder();
mailFolder.setDisplayName("displayName-value");
mailFolder.setIsHidden(true);
MailFolder result = graphClient.me().mailFolders().byMailFolderId("{mailFolder-id}").childFolders().post(mailFolder);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 JavaScript 

Copy

```javascript
const options = {
	authProvider,
};

const client = Client.init(options);

const mailFolder = {
  displayName: 'displayName-value',
  isHidden: true
};

await client.api('/me/mailFolders/{id}/childFolders')
	.post(mailFolder);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PHP 

Copy

```php
<?php
use Microsoft\Graph\GraphServiceClient;
use Microsoft\Graph\Generated\Models\MailFolder;

$graphServiceClient = new GraphServiceClient($tokenRequestContext, $scopes);

$requestBody = new MailFolder();
$requestBody->setDisplayName('displayName-value');
$requestBody->setIsHidden(true);

$result = $graphServiceClient->me()->mailFolders()->byMailFolderId('mailFolder-id')->childFolders()->post($requestBody)->wait();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PowerShell 

Copy

```powershell
Import-Module Microsoft.Graph.Mail

$params = @{
	displayName = "displayName-value"
	isHidden = $true
}

# A UPN can also be used as -UserId.
New-MgUserMailFolderChildFolder -UserId $userId -MailFolderId $mailFolderId -BodyParameter $params
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Python 

Copy

```python
# Code snippets are only available for the latest version. Current version is 1.x
from msgraph import GraphServiceClient
from msgraph.generated.models.mail_folder import MailFolder
# To initialize your graph_client, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=python
request_body = MailFolder(
	display_name = "displayName-value",
	is_hidden = True,
)

result = await graph_client.me.mail_folders.by_mail_folder_id('mailFolder-id').child_folders.post(request_body)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#response-1)
##### Response

The following example shows the response.

> **Note:**The response object shown here might be shortened for readability.

 HTTP 

Copy

```http
HTTP/1.1 200 OK
Content-type: application/json

{
  "displayName": "displayName-value",
  "parentFolderId": "parentFolderId-value",
  "childFolderCount": 99,
  "unreadItemCount": 99,
  "totalItemCount": 99,
  "id": "id-value",
  "isHidden": true
}
```

* * *

Feedback
--------

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

* * *

Additional resources
--------------------

Events

[AI Apps & Agents Dev Days](https://aka.ms/AIAppsandAgentsLearn)

Mar 16, 8 AM - Mar 16, 8 AM

Experiment with what's next in AI-driven apps and agent design

[Register now](https://aka.ms/AIAppsandAgentsLearn)

* * *

*   Last updated on 07/23/2025

In this article
---------------

1.   [Permissions](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#permissions)
2.   [HTTP request](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#http-request)
3.   [Request headers](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#request-headers)
4.   [Request body](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#request-body)
5.   [Response](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#response)
6.   [Example](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#example)

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

Ask Learn
---------

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmailfolder-post-childfolders%3Fview%3Dgraph-rest-1.0)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0
---
Title: List childFolders - Microsoft Graph v1.0

URL Source: https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0

Markdown Content:
List childFolders - Microsoft Graph v1.0 | Microsoft Learn
===============

[Skip to main content](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#main)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#)

Microsoft Build 2026
--------------------

June 2-3, 2026

Go deep on real code and real systems in San Francisco and online

[Learn more](https://aka.ms/MSBuild_FY26_BN_MSLearn_Hero)

Dismiss alert

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#)

![Image 1](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0)

![Image 2](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#)

![Image 3](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0)

![Image 4](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#)

[Microsoft Graph](https://learn.microsoft.com/en-us/graph/)
*   [Guides](https://learn.microsoft.com/en-us/graph/overview)
*   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
*   Resources
    *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
    *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
    *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
    *   [Community calls](https://aka.ms/M365DevCalls)
    *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
    *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
    *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
    *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
    *   [Support](https://developer.microsoft.com/en-us/graph/support)
    *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
    *   Developer program
        *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
        *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
        *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
        *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

*   More
    *   [Guides](https://learn.microsoft.com/en-us/graph/overview)
    *   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
    *   Resources
        *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
        *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
        *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
        *   [Community calls](https://aka.ms/M365DevCalls)
        *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
        *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
        *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
        *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
        *   [Support](https://developer.microsoft.com/en-us/graph/support)
        *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
        *   Developer program
            *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
            *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
            *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
            *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

[Download SDKs](https://learn.microsoft.com/graph/sdks/sdks-overview)[Open Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer)

Version Microsoft Graph REST API v1.0
*   [1.0](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0)
*   [beta](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-beta)

Search 

 Suggestions will filter as you type 

*   [Overview of Microsoft Graph](https://learn.microsoft.com/en-us/graph/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [What's new](https://learn.microsoft.com/en-us/graph/whats-new-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [API changelog](https://developer.microsoft.com/en-us/graph/changelog)
*   [Quick start](https://developer.microsoft.com/en-us/graph/quick-start)
*   [Authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference?view=graph-rest-1.0)
*   [Use the API](https://learn.microsoft.com/en-us/graph/use-the-api?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use SDKs](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use the toolkit](https://learn.microsoft.com/en-us/graph/toolkit/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Deploy with Bicep](https://learn.microsoft.com/en-us/graph/templates?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Known issues](https://developer.microsoft.com/graph/known-issues)
*   [Errors](https://learn.microsoft.com/en-us/graph/errors?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   API v1.0 reference
    *   [Overview](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0&preserve-view=true)
    *   Users
    *   Groups
    *   Applications
    *   Agents
    *   Backup storage
    *   Calendars
    *   Change notifications
    *   Compliance
    *   Cross-device experiences
    *   Customer booking
    *   Device and app management
    *   Education
    *   Employee experience
    *   Extensions
    *   External data connections
    *   Files
    *   Identity and access
    *   Mail
        *   [Overview](https://learn.microsoft.com/en-us/graph/api/resources/mail-api-overview?view=graph-rest-1.0)
        *   Message
        *   Attachment
        *   Outlook category
        *   Mail folder
            *   [Mail folder](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0)
            *   [List mail search folders](https://learn.microsoft.com/en-us/graph/api/user-list-mailfolders?view=graph-rest-1.0)
            *   [Get mail search folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-get?view=graph-rest-1.0)
            *   [Create mail folder](https://learn.microsoft.com/en-us/graph/api/user-post-mailfolders?view=graph-rest-1.0)
            *   [List child folders](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0)
            *   [Create child folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0)
            *   [Create message in folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-messages?view=graph-rest-1.0)
            *   [List messages in folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0)
            *   [Update mail folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-update?view=graph-rest-1.0)
            *   [Delete mail search folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-delete?view=graph-rest-1.0)
            *   [Copy mail folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-copy?view=graph-rest-1.0)
            *   [Get mail folder delta](https://learn.microsoft.com/en-us/graph/api/mailfolder-delta?view=graph-rest-1.0)
            *   [Move mail folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-move?view=graph-rest-1.0)
            *   [Permanently delete](https://learn.microsoft.com/en-us/graph/api/mailfolder-permanentdelete?view=graph-rest-1.0)
            *   Extended properties

        *   Mail search folder
        *   Message rule
        *   Message trace
        *   Focused Inbox
        *   Extended properties

    *   Notes
    *   People and workplace intelligence
    *   Personal contacts
    *   Reports
    *   Partner billing reports
    *   Search
    *   Security
    *   Sites and lists
    *   Tasks and plans
    *   Teamwork and communications
    *   To-do tasks
    *   Workbooks and charts

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

Ask Learn Ask Learn Focus mode

Table of contents[Read in English](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0&tabs=http)Add to Collections Add to plan[Edit](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/v1.0/api/mailfolder-list-childfolders.md)

* * *

#### Share via

[Facebook](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmailfolder-list-childfolders%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dfacebook)[x.com](https://twitter.com/intent/tweet?original_referer=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmailfolder-list-childfolders%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dtwitter&tw_p=tweetbutton&url=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmailfolder-list-childfolders%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dtwitter)[LinkedIn](https://www.linkedin.com/feed/?shareActive=true&text=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmailfolder-list-childfolders%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dlinkedin)[Email](mailto:?subject=%5BShared%20Article%5D%20List%20childFolders%20-%20Microsoft%20Graph%20v1.0%20%7C%20Microsoft%20Learn&body=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmailfolder-list-childfolders%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Demail)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#) or [changing directories](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0).

List childFolders
=================

Feedback

 Summarize this article for me 

In this article
---------------

1.   [Permissions](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#permissions)
2.   [HTTP request](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#http-request)
3.   [Optional query parameters](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#optional-query-parameters)
4.   [Request headers](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#request-headers)
5.   [Request body](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#request-body)
6.   [Response](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#response)
7.   [Example](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#example)

Show 3 more

Namespace: microsoft.graph

Get the folder collection under the specified folder. You can use the `.../me/mailFolders` shortcut to get the top-level folder collection and navigate to another folder.

By default, this operation does not return hidden folders. Use a query parameter _includeHiddenFolders_ to include them in the response.

This API is available in the following [national cloud deployments](https://learn.microsoft.com/en-us/graph/deployments).

Expand table

| Global service | US Government L4 | US Government L5 (DOD) | China operated by 21Vianet |
| --- | --- | --- | --- |
| ✅ | ✅ | ✅ | ✅ |

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#permissions)
Permissions
-----------

Choose the permission or permissions marked as least privileged for this API. Use a higher privileged permission or permissions [only if your app requires it](https://learn.microsoft.com/en-us/graph/permissions-overview#best-practices-for-using-microsoft-graph-permissions). For details about delegated and application permissions, see [Permission types](https://learn.microsoft.com/en-us/graph/permissions-overview#permission-types). To learn more about these permissions, see the [permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference).

Expand table

| Permission type | Least privileged permissions | Higher privileged permissions |
| --- | --- | --- |
| Delegated (work or school account) | Mail.ReadBasic | Mail.ReadWrite, Mail.Read |
| Delegated (personal Microsoft account) | Mail.ReadBasic | Mail.ReadWrite, Mail.Read |
| Application | Mail.ReadBasic.All | Mail.ReadWrite, Mail.Read |

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#http-request)
HTTP request
------------

To get all the child folders under the specified folder, excluding those that are hidden:

 HTTP 

Copy

```http
GET /me/mailFolders/{id}/childFolders
GET /users/{id | userPrincipalName}/mailFolders/{id}/childFolders
```

To include _hidden_ child folders in the response:

 HTTP 

Copy

```http
GET /me/mailFolders/{id}/childFolders?includeHiddenFolders=true
GET /users/{id | userPrincipalName}/mailFolders/{id}/childFolders?includeHiddenFolders=true
```

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#optional-query-parameters)
Optional query parameters
-------------------------

To return a list of all childFolders including those that are hidden (their **isHidden** property is true), in the request URL, specify the `includeHiddenFolders` query parameter as `true`, as shown in the [HTTP request](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#http-request) section.

This method supports the [OData Query Parameters](https://learn.microsoft.com/en-us/graph/query-parameters) to help customize the response.

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#request-headers)
Request headers
---------------

Expand table

| Name | Type | Description |
| --- | --- | --- |
| Authorization | string | Bearer {token}. Required. Learn more about [authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/auth-concepts). |

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#request-body)
Request body
------------

Don't supply a request body for this method.

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#response)
Response
--------

If successful, this method returns a `200 OK` response code and collection of [mailFolder](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0) objects in the response body.

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#example)
Example
-------

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#example-1-list-mail-folders)
### Example 1: List mail folders

The following example shows a request.

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#request)
##### Request

The following example shows a request.

*   [HTTP](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#tabpanel_1_http)
*   [C#](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#tabpanel_1_csharp)
*   [Go](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#tabpanel_1_go)
*   [Java](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#tabpanel_1_java)
*   [JavaScript](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#tabpanel_1_javascript)
*   [PHP](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#tabpanel_1_php)
*   [PowerShell](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#tabpanel_1_powershell)
*   [Python](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#tabpanel_1_python)

 msgraph 

Copy Try It

```msgraph
GET https://graph.microsoft.com/v1.0/me/mailFolders/AAMkAGVmMDEzMTM4LTZmYWUtNDdkNC1hMDZiLTU1OGY5OTZhYmY4OAAuAAAAAAAiQ8W967B7TKBjgx9rVEURAQAiIsqMbYjsT5e-T7KzowPTAAAAAAFNAAA=/childFolders
```

 C# 

Copy

```csharp
// Code snippets are only available for the latest version. Current version is 5.x

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=csharp
var result = await graphClient.Me.MailFolders["{mailFolder-id}"].ChildFolders.GetAsync();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Go 

Copy

```go
// Code snippets are only available for the latest major version. Current major version is $v1.*

// Dependencies
import (
	  "context"
	  msgraphsdk "github.com/microsoftgraph/msgraph-sdk-go"
	  //other-imports
)

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=go
childFolders, err := graphClient.Me().MailFolders().ByMailFolderId("mailFolder-id").ChildFolders().Get(context.Background(), nil)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Java 

Copy

```java
// Code snippets are only available for the latest version. Current version is 6.x

GraphServiceClient graphClient = new GraphServiceClient(requestAdapter);

MailFolderCollectionResponse result = graphClient.me().mailFolders().byMailFolderId("{mailFolder-id}").childFolders().get();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 JavaScript 

Copy

```javascript
const options = {
	authProvider,
};

const client = Client.init(options);

let childFolders = await client.api('/me/mailFolders/AAMkAGVmMDEzMTM4LTZmYWUtNDdkNC1hMDZiLTU1OGY5OTZhYmY4OAAuAAAAAAAiQ8W967B7TKBjgx9rVEURAQAiIsqMbYjsT5e-T7KzowPTAAAAAAFNAAA=/childFolders')
	.get();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PHP 

Copy

```php
<?php
use Microsoft\Graph\GraphServiceClient;

$graphServiceClient = new GraphServiceClient($tokenRequestContext, $scopes);

$result = $graphServiceClient->me()->mailFolders()->byMailFolderId('mailFolder-id')->childFolders()->get()->wait();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PowerShell 

Copy

```powershell
Import-Module Microsoft.Graph.Mail

# A UPN can also be used as -UserId.
Get-MgUserMailFolderChildFolder -UserId $userId -MailFolderId $mailFolderId
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Python 

Copy

```python
# Code snippets are only available for the latest version. Current version is 1.x
from msgraph import GraphServiceClient
# To initialize your graph_client, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=python

result = await graph_client.me.mail_folders.by_mail_folder_id('mailFolder-id').child_folders.get()
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#response-1)
##### Response

The following example shows the response. Note: The response object shown here might be shortened for readability.

 HTTP 

Copy

```http
HTTP/1.1 200 OK
Content-type: application/json

{
  "value": [
    {
      "id": "id-value",
      "displayName": "displayName-value",
      "parentFolderId": "parentFolderId-value",
      "childFolderCount": 99,
      "unreadItemCount": 99,
      "totalItemCount": 99,
      "isHidden": false
    }
  ]
}
```

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#example-2-include-hidden-child-folders-under-a-specified-mail-folder)
### Example 2: Include hidden child folders under a specified mail folder

The next example uses the `includeHiddenFolders` query parameter to get a list of child folders under a specified mail folder including hidden mail folders. The response includes the "Clutters" folder that has the **isHidden** set to true.

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#request-1)
##### Request

The following example shows a request.

*   [HTTP](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#tabpanel_2_http)
*   [C#](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#tabpanel_2_csharp)
*   [Go](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#tabpanel_2_go)
*   [Java](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#tabpanel_2_java)
*   [JavaScript](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#tabpanel_2_javascript)
*   [PHP](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#tabpanel_2_php)
*   [PowerShell](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#tabpanel_2_powershell)
*   [Python](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#tabpanel_2_python)

 msgraph 

Copy Try It

```msgraph
GET https://graph.microsoft.com/v1.0/me/mailFolders/AAMkAGVmMDEzMTM4LTZmYWUtNDdkNC1hMDZiLTU1OGY5OTZhYmY4OAAuAAAAAAAiQ8W967B7TKBjgx9rVEURAQAiIsqMbYjsT5e-T7KzowPTAAAAAAFNAAA=/childFolders?includeHiddenFolders=true
```

 C# 

Copy

```csharp
// Code snippets are only available for the latest version. Current version is 5.x

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=csharp
var result = await graphClient.Me.MailFolders["{mailFolder-id}"].ChildFolders.GetAsync((requestConfiguration) =>
{
	requestConfiguration.QueryParameters.IncludeHiddenFolders = "true";
});
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Go 

Copy

```go
// Code snippets are only available for the latest major version. Current major version is $v1.*

// Dependencies
import (
	  "context"
	  msgraphsdk "github.com/microsoftgraph/msgraph-sdk-go"
	  graphusers "github.com/microsoftgraph/msgraph-sdk-go/users"
	  //other-imports
)

requestIncludeHiddenFolders := "true"

requestParameters := &graphusers.MailFoldersItemChildFoldersRequestBuilderGetQueryParameters{
	IncludeHiddenFolders: &requestIncludeHiddenFolders,
}
configuration := &graphusers.MailFoldersItemChildFoldersRequestBuilderGetRequestConfiguration{
	QueryParameters: requestParameters,
}

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=go
childFolders, err := graphClient.Me().MailFolders().ByMailFolderId("mailFolder-id").ChildFolders().Get(context.Background(), configuration)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Java 

Copy

```java
// Code snippets are only available for the latest version. Current version is 6.x

GraphServiceClient graphClient = new GraphServiceClient(requestAdapter);

MailFolderCollectionResponse result = graphClient.me().mailFolders().byMailFolderId("{mailFolder-id}").childFolders().get(requestConfiguration -> {
	requestConfiguration.queryParameters.includeHiddenFolders = "true";
});
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 JavaScript 

Copy

```javascript
const options = {
	authProvider,
};

const client = Client.init(options);

let childFolders = await client.api('/me/mailFolders/AAMkAGVmMDEzMTM4LTZmYWUtNDdkNC1hMDZiLTU1OGY5OTZhYmY4OAAuAAAAAAAiQ8W967B7TKBjgx9rVEURAQAiIsqMbYjsT5e-T7KzowPTAAAAAAFNAAA=/childFolders?includeHiddenFolders=true')
	.get();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PHP 

Copy

```php
<?php
use Microsoft\Graph\GraphServiceClient;
use Microsoft\Graph\Generated\Users\Item\MailFolders\Item\ChildFolders\ChildFoldersRequestBuilderGetRequestConfiguration;

$graphServiceClient = new GraphServiceClient($tokenRequestContext, $scopes);

$requestConfiguration = new ChildFoldersRequestBuilderGetRequestConfiguration();
$queryParameters = ChildFoldersRequestBuilderGetRequestConfiguration::createQueryParameters();
$queryParameters->includeHiddenFolders = "true";
$requestConfiguration->queryParameters = $queryParameters;

$result = $graphServiceClient->me()->mailFolders()->byMailFolderId('mailFolder-id')->childFolders()->get($requestConfiguration)->wait();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PowerShell 

Copy

```powershell
Import-Module Microsoft.Graph.Mail

# A UPN can also be used as -UserId.
Get-MgUserMailFolderChildFolder -UserId $userId -MailFolderId $mailFolderId -Includehiddenfolders true
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Python 

Copy

```python
# Code snippets are only available for the latest version. Current version is 1.x
from msgraph import GraphServiceClient
from msgraph.generated.users.item.mail_folders.item.child_folders.child_folders_request_builder import ChildFoldersRequestBuilder
from kiota_abstractions.base_request_configuration import RequestConfiguration
# To initialize your graph_client, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=python
query_params = ChildFoldersRequestBuilder.ChildFoldersRequestBuilderGetQueryParameters(
		include_hidden_folders = "true",
)

request_configuration = RequestConfiguration(
query_parameters = query_params,
)

result = await graph_client.me.mail_folders.by_mail_folder_id('mailFolder-id').child_folders.get(request_configuration = request_configuration)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#response-2)
##### Response

The following example shows the response. Note: The response object shown here might be shortened for readability.

 HTTP 

Copy

```http
HTTP/1.1 200 OK
Content-type: application/json

{
  "value": [
    {
      "id": "AAMkAGVmMDEzA",
      "displayName": "Internal Screens",
      "parentFolderId": "AAMkAGVmMDEzM",
      "childFolderCount": 0,
      "unreadItemCount": 2,
      "totalItemCount": 2,
      "isHidden": false
    },
    {
      "id": "AAMkAGVmMDEzB",
      "displayName": "Clutters",
      "parentFolderId": "AAMkAGVmMDEzM",
      "childFolderCount": 0,
      "unreadItemCount": 5,
      "totalItemCount": 5,
      "isHidden": true
    }
  ]
}
```

* * *

Feedback
--------

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

* * *

Additional resources
--------------------

Events

[AI Apps & Agents Dev Days](https://aka.ms/AIAppsandAgentsLearn)

Mar 16, 8 AM - Mar 16, 8 AM

Experiment with what's next in AI-driven apps and agent design

[Register now](https://aka.ms/AIAppsandAgentsLearn)

* * *

*   Last updated on 06/22/2024

In this article
---------------

1.   [Permissions](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#permissions)
2.   [HTTP request](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#http-request)
3.   [Optional query parameters](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#optional-query-parameters)
4.   [Request headers](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#request-headers)
5.   [Request body](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#request-body)
6.   [Response](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#response)
7.   [Example](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#example)

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

Ask Learn
---------

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmailfolder-list-childfolders%3Fview%3Dgraph-rest-1.0)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0
---
Title: List messages - Microsoft Graph v1.0

URL Source: https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0

Published Time: Wed, 23 Jul 2025 10:08:02 GMT

Markdown Content:
List messages - Microsoft Graph v1.0 | Microsoft Learn
===============

[Skip to main content](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#main)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#)

Microsoft Build 2026
--------------------

June 2-3, 2026

Go deep on real code and real systems in San Francisco and online

[Learn more](https://aka.ms/MSBuild_FY26_BN_MSLearn_Hero)

Dismiss alert

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#)

![Image 1](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0)

![Image 2](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#)

![Image 3](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0)

![Image 4](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#)

[Microsoft Graph](https://learn.microsoft.com/en-us/graph/)
*   [Guides](https://learn.microsoft.com/en-us/graph/overview)
*   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
*   Resources
    *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
    *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
    *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
    *   [Community calls](https://aka.ms/M365DevCalls)
    *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
    *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
    *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
    *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
    *   [Support](https://developer.microsoft.com/en-us/graph/support)
    *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
    *   Developer program
        *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
        *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
        *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
        *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

*   More
    *   [Guides](https://learn.microsoft.com/en-us/graph/overview)
    *   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
    *   Resources
        *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
        *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
        *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
        *   [Community calls](https://aka.ms/M365DevCalls)
        *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
        *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
        *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
        *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
        *   [Support](https://developer.microsoft.com/en-us/graph/support)
        *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
        *   Developer program
            *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
            *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
            *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
            *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

[Download SDKs](https://learn.microsoft.com/graph/sdks/sdks-overview)[Open Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer)

Version Microsoft Graph REST API v1.0
*   [1.0](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0)
*   [beta](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-beta)

Search 

 Suggestions will filter as you type 

*   [Overview of Microsoft Graph](https://learn.microsoft.com/en-us/graph/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [What's new](https://learn.microsoft.com/en-us/graph/whats-new-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [API changelog](https://developer.microsoft.com/en-us/graph/changelog)
*   [Quick start](https://developer.microsoft.com/en-us/graph/quick-start)
*   [Authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference?view=graph-rest-1.0)
*   [Use the API](https://learn.microsoft.com/en-us/graph/use-the-api?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use SDKs](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use the toolkit](https://learn.microsoft.com/en-us/graph/toolkit/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Deploy with Bicep](https://learn.microsoft.com/en-us/graph/templates?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Known issues](https://developer.microsoft.com/graph/known-issues)
*   [Errors](https://learn.microsoft.com/en-us/graph/errors?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   API v1.0 reference
    *   [Overview](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0&preserve-view=true)
    *   Users
    *   Groups
    *   Applications
    *   Agents
    *   Backup storage
    *   Calendars
    *   Change notifications
    *   Compliance
    *   Cross-device experiences
    *   Customer booking
    *   Device and app management
    *   Education
    *   Employee experience
    *   Extensions
    *   External data connections
    *   Files
    *   Identity and access
    *   Mail
        *   [Overview](https://learn.microsoft.com/en-us/graph/api/resources/mail-api-overview?view=graph-rest-1.0)
        *   Message
        *   Attachment
        *   Outlook category
        *   Mail folder
            *   [Mail folder](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0)
            *   [List mail search folders](https://learn.microsoft.com/en-us/graph/api/user-list-mailfolders?view=graph-rest-1.0)
            *   [Get mail search folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-get?view=graph-rest-1.0)
            *   [Create mail folder](https://learn.microsoft.com/en-us/graph/api/user-post-mailfolders?view=graph-rest-1.0)
            *   [List child folders](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-childfolders?view=graph-rest-1.0)
            *   [Create child folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-childfolders?view=graph-rest-1.0)
            *   [Create message in folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-messages?view=graph-rest-1.0)
            *   [List messages in folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0)
            *   [Update mail folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-update?view=graph-rest-1.0)
            *   [Delete mail search folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-delete?view=graph-rest-1.0)
            *   [Copy mail folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-copy?view=graph-rest-1.0)
            *   [Get mail folder delta](https://learn.microsoft.com/en-us/graph/api/mailfolder-delta?view=graph-rest-1.0)
            *   [Move mail folder](https://learn.microsoft.com/en-us/graph/api/mailfolder-move?view=graph-rest-1.0)
            *   [Permanently delete](https://learn.microsoft.com/en-us/graph/api/mailfolder-permanentdelete?view=graph-rest-1.0)
            *   Extended properties

        *   Mail search folder
        *   Message rule
        *   Message trace
        *   Focused Inbox
        *   Extended properties

    *   Notes
    *   People and workplace intelligence
    *   Personal contacts
    *   Reports
    *   Partner billing reports
    *   Search
    *   Security
    *   Sites and lists
    *   Tasks and plans
    *   Teamwork and communications
    *   To-do tasks
    *   Workbooks and charts

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

Ask Learn Ask Learn Focus mode

Table of contents[Read in English](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0&tabs=http)Add to Collections Add to plan[Edit](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/v1.0/api/mailfolder-list-messages.md)

* * *

#### Share via

[Facebook](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmailfolder-list-messages%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dfacebook)[x.com](https://twitter.com/intent/tweet?original_referer=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmailfolder-list-messages%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dtwitter&tw_p=tweetbutton&url=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmailfolder-list-messages%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dtwitter)[LinkedIn](https://www.linkedin.com/feed/?shareActive=true&text=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmailfolder-list-messages%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dlinkedin)[Email](mailto:?subject=%5BShared%20Article%5D%20List%20messages%20-%20Microsoft%20Graph%20v1.0%20%7C%20Microsoft%20Learn&body=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmailfolder-list-messages%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Demail)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#) or [changing directories](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0).

List messages
=============

Feedback

 Summarize this article for me 

In this article
---------------

1.   [Permissions](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#permissions)
2.   [HTTP request](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#http-request)
3.   [Optional query parameters](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#optional-query-parameters)
4.   [Request headers](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#request-headers)
5.   [Request body](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#request-body)
6.   [Response](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#response)
7.   [Example](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#example)

Show 3 more

Namespace: microsoft.graph

Get all the messages in the specified user's mailbox, or those messages in a specified folder in the mailbox.

This API is available in the following [national cloud deployments](https://learn.microsoft.com/en-us/graph/deployments).

Expand table

| Global service | US Government L4 | US Government L5 (DOD) | China operated by 21Vianet |
| --- | --- | --- | --- |
| ✅ | ✅ | ✅ | ✅ |

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#permissions)
Permissions
-----------

Choose the permission or permissions marked as least privileged for this API. Use a higher privileged permission or permissions [only if your app requires it](https://learn.microsoft.com/en-us/graph/permissions-overview#best-practices-for-using-microsoft-graph-permissions). For details about delegated and application permissions, see [Permission types](https://learn.microsoft.com/en-us/graph/permissions-overview#permission-types). To learn more about these permissions, see the [permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference).

Expand table

| Permission type | Least privileged permissions | Higher privileged permissions |
| --- | --- | --- |
| Delegated (work or school account) | Mail.ReadBasic | Mail.ReadWrite, Mail.Read |
| Delegated (personal Microsoft account) | Mail.ReadBasic | Mail.ReadWrite, Mail.Read |
| Application | Mail.ReadBasic.All | Mail.ReadWrite, Mail.Read |

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#http-request)
HTTP request
------------

 HTTP 

Copy

```http
GET /me/mailFolders/{id}/messages
GET /users/{id | userPrincipalName}/mailFolders/{id}/messages
```

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#optional-query-parameters)
Optional query parameters
-------------------------

This method supports the [OData Query Parameters](https://learn.microsoft.com/en-us/graph/query-parameters) to help customize the response.

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#request-headers)
Request headers
---------------

Expand table

| Name | Type | Description |
| --- | --- | --- |
| Authorization | string | Bearer {token}. Required. Learn more about [authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/auth-concepts). |

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#request-body)
Request body
------------

Don't supply a request body for this method.

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#response)
Response
--------

If successful, this method returns a `200 OK` response code and collection of [Message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0) objects in the response body.

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#example)
Example
-------

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#request)
##### Request

The following example shows a request.

*   [HTTP](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#tabpanel_1_http)
*   [C#](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#tabpanel_1_csharp)
*   [Go](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#tabpanel_1_go)
*   [Java](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#tabpanel_1_java)
*   [JavaScript](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#tabpanel_1_javascript)
*   [PHP](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#tabpanel_1_php)
*   [PowerShell](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#tabpanel_1_powershell)
*   [Python](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#tabpanel_1_python)

 msgraph 

Copy Try It

```msgraph
GET https://graph.microsoft.com/v1.0/me/mailFolders/AAMkAGVmMDEzMTM4LTZmYWUtNDdkNC1hMDZiLTU1OGY5OTZhYmY4OAAuAAAAAAAiQ8W967B7TKBjgx9rVEURAQAiIsqMbYjsT5e-T7KzowPTAAAAAAFNAAA=/messages
```

 C# 

Copy

```csharp
// Code snippets are only available for the latest version. Current version is 5.x

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=csharp
var result = await graphClient.Me.MailFolders["{mailFolder-id}"].Messages.GetAsync();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Go 

Copy

```go
// Code snippets are only available for the latest major version. Current major version is $v1.*

// Dependencies
import (
	  "context"
	  msgraphsdk "github.com/microsoftgraph/msgraph-sdk-go"
	  //other-imports
)

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=go
messages, err := graphClient.Me().MailFolders().ByMailFolderId("mailFolder-id").Messages().Get(context.Background(), nil)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Java 

Copy

```java
// Code snippets are only available for the latest version. Current version is 6.x

GraphServiceClient graphClient = new GraphServiceClient(requestAdapter);

MessageCollectionResponse result = graphClient.me().mailFolders().byMailFolderId("{mailFolder-id}").messages().get();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 JavaScript 

Copy

```javascript
const options = {
	authProvider,
};

const client = Client.init(options);

let messages = await client.api('/me/mailFolders/AAMkAGVmMDEzMTM4LTZmYWUtNDdkNC1hMDZiLTU1OGY5OTZhYmY4OAAuAAAAAAAiQ8W967B7TKBjgx9rVEURAQAiIsqMbYjsT5e-T7KzowPTAAAAAAFNAAA=/messages')
	.get();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PHP 

Copy

```php
<?php
use Microsoft\Graph\GraphServiceClient;

$graphServiceClient = new GraphServiceClient($tokenRequestContext, $scopes);

$result = $graphServiceClient->me()->mailFolders()->byMailFolderId('mailFolder-id')->messages()->get()->wait();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PowerShell 

Copy

```powershell
Import-Module Microsoft.Graph.Mail

# A UPN can also be used as -UserId.
Get-MgUserMailFolderMessage -UserId $userId -MailFolderId $mailFolderId
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Python 

Copy

```python
# Code snippets are only available for the latest version. Current version is 1.x
from msgraph import GraphServiceClient
# To initialize your graph_client, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=python

result = await graph_client.me.mail_folders.by_mail_folder_id('mailFolder-id').messages.get()
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

[](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#response-1)
##### Response

The following example shows the response. Note: The response object shown here might be shortened for readability.

 HTTP 

Copy

```http
HTTP/1.1 200 OK
Content-type: application/json

{
  "value": [
    {
      "receivedDateTime": "2018-02-13T03:53:55Z",
      "sentDateTime": "2018-02-13T03:53:55Z",
      "hasAttachments": true,
      "subject": "MyAnalytics | Your past week",
      "body": {
        "contentType": "html",
        "content": "<html lang=\"en\">\r\n<head></head>\r\n<body> </body>\r\n</html>\r\n"
      },
      "bodyPreview": "February 4-10, 2018\r\n\r\n\r\nHi Megan Bowen,\r\n\r\nWe've got your highlights from last week\r\n\r\n\r\n\r\nYour time\r\n\r\n\r\nEmail hours\r\n\r\n\r\n\r\n\r\n0 hrs\r\n\r\n\r\n\r\nMeeting hours\r\n\r\n\r\n\r\n\r\n12 hrs\r\n\r\n\r\n\r\n\r\nFocus hours\r\n\r\n\r\n\r\n\r\n30 hrs\r\n\r\n\r\n\r\n\r\n\r\nGoals keep you motivated. Set them"
    }
  ]
}
```

* * *

Feedback
--------

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

* * *

Additional resources
--------------------

Events

[AI Apps & Agents Dev Days](https://aka.ms/AIAppsandAgentsLearn)

Mar 16, 8 AM - Mar 16, 8 AM

Experiment with what's next in AI-driven apps and agent design

[Register now](https://aka.ms/AIAppsandAgentsLearn)

* * *

*   Last updated on 07/23/2025

In this article
---------------

1.   [Permissions](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#permissions)
2.   [HTTP request](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#http-request)
3.   [Optional query parameters](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#optional-query-parameters)
4.   [Request headers](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#request-headers)
5.   [Request body](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#request-body)
6.   [Response](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#response)
7.   [Example](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#example)

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

Ask Learn
---------

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messages?view=graph-rest-1.0#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmailfolder-list-messages%3Fview%3Dgraph-rest-1.0)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/graph/api/message-post?view=graph-rest-1.0
---
Title: 404 - Content not found

URL Source: https://learn.microsoft.com/en-us/graph/api/message-post?view=graph-rest-1.0

Warning: Target URL returned error 404: Not Found

Markdown Content:
404 - Content not found
===============

[Skip to main content](https://learn.microsoft.com/en-us/graph/api/message-post?view=graph-rest-1.0#main)

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/message-post?view=graph-rest-1.0#)

![Image 1](https://learn.microsoft.com/en-us/graph/api/message-post?view=graph-rest-1.0)

![Image 2](https://learn.microsoft.com/en-us/graph/api/message-post?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/message-post?view=graph-rest-1.0#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/message-post?view=graph-rest-1.0#)

![Image 3](https://learn.microsoft.com/en-us/graph/api/message-post?view=graph-rest-1.0)

![Image 4](https://learn.microsoft.com/en-us/graph/api/message-post?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/message-post?view=graph-rest-1.0#)

![Image 5](https://learn.microsoft.com/en-us/media/learn/not-found/learn-not-found-dark-mode.png?branch=main)![Image 6](https://learn.microsoft.com/en-us/media/learn/not-found/learn-not-found-light-mode.png?branch=main)

404 - Page not found
====================

We couldn't find this page. You can try [signing in](https://learn.microsoft.com/en-us/graph/api/message-post?view=graph-rest-1.0#), or choosing from the relevant [search results](https://learn.microsoft.com/en-us/search/index?search=graph%20api%20message%20post) below:

We couldn't find this page. You can try [changing directories](https://learn.microsoft.com/en-us/graph/api/message-post?view=graph-rest-1.0#), or choosing from the relevant [search results](https://learn.microsoft.com/en-us/search/index?search=graph%20api%20message%20post) below:

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-post%3Fview%3Dgraph-rest-1.0)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0
---
Title: Update message - Microsoft Graph v1.0

URL Source: https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0

Published Time: Sat, 14 Mar 2026 00:52:22 GMT

Markdown Content:
Update message - Microsoft Graph v1.0 | Microsoft Learn
===============

[Skip to main content](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#main)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#)

Microsoft Build 2026
--------------------

June 2-3, 2026

Go deep on real code and real systems in San Francisco and online

[Learn more](https://aka.ms/MSBuild_FY26_BN_MSLearn_Hero)

Dismiss alert

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#)

![Image 1](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0)

![Image 2](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#)

![Image 3](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0)

![Image 4](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#)

[Microsoft Graph](https://learn.microsoft.com/en-us/graph/)
*   [Guides](https://learn.microsoft.com/en-us/graph/overview)
*   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
*   Resources
    *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
    *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
    *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
    *   [Community calls](https://aka.ms/M365DevCalls)
    *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
    *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
    *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
    *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
    *   [Support](https://developer.microsoft.com/en-us/graph/support)
    *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
    *   Developer program
        *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
        *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
        *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
        *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

*   More
    *   [Guides](https://learn.microsoft.com/en-us/graph/overview)
    *   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
    *   Resources
        *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
        *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
        *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
        *   [Community calls](https://aka.ms/M365DevCalls)
        *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
        *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
        *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
        *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
        *   [Support](https://developer.microsoft.com/en-us/graph/support)
        *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
        *   Developer program
            *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
            *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
            *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
            *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

[Download SDKs](https://learn.microsoft.com/graph/sdks/sdks-overview)[Open Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer)

Version Microsoft Graph REST API v1.0
*   [1.0](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0)
*   [beta](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-beta)

Search 

 Suggestions will filter as you type 

*   [Overview of Microsoft Graph](https://learn.microsoft.com/en-us/graph/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [What's new](https://learn.microsoft.com/en-us/graph/whats-new-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [API changelog](https://developer.microsoft.com/en-us/graph/changelog)
*   [Quick start](https://developer.microsoft.com/en-us/graph/quick-start)
*   [Authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference?view=graph-rest-1.0)
*   [Use the API](https://learn.microsoft.com/en-us/graph/use-the-api?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use SDKs](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use the toolkit](https://learn.microsoft.com/en-us/graph/toolkit/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Deploy with Bicep](https://learn.microsoft.com/en-us/graph/templates?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Known issues](https://developer.microsoft.com/graph/known-issues)
*   [Errors](https://learn.microsoft.com/en-us/graph/errors?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   API v1.0 reference
    *   [Overview](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0&preserve-view=true)
    *   Users
    *   Groups
    *   Applications
    *   Agents
    *   Backup storage
    *   Calendars
    *   Change notifications
    *   Compliance
    *   Cross-device experiences
    *   Customer booking
    *   Device and app management
    *   Education
    *   Employee experience
    *   Extensions
    *   External data connections
    *   Files
    *   Identity and access
    *   Mail
        *   [Overview](https://learn.microsoft.com/en-us/graph/api/resources/mail-api-overview?view=graph-rest-1.0)
        *   Message
            *   [Message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0)
            *   [List messages](https://learn.microsoft.com/en-us/graph/api/user-list-messages?view=graph-rest-1.0)
            *   [Create draft message](https://learn.microsoft.com/en-us/graph/api/user-post-messages?view=graph-rest-1.0)
            *   [Get message](https://learn.microsoft.com/en-us/graph/api/message-get?view=graph-rest-1.0)
            *   [Update message](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0)
            *   [Delete message](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0)
            *   [Copy message](https://learn.microsoft.com/en-us/graph/api/message-copy?view=graph-rest-1.0)
            *   [Create draft to forward message](https://learn.microsoft.com/en-us/graph/api/message-createforward?view=graph-rest-1.0)
            *   [Create draft to reply](https://learn.microsoft.com/en-us/graph/api/message-createreply?view=graph-rest-1.0)
            *   [Create draft to reply-all](https://learn.microsoft.com/en-us/graph/api/message-createreplyall?view=graph-rest-1.0)
            *   [Get message delta](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0)
            *   [Forward message](https://learn.microsoft.com/en-us/graph/api/message-forward?view=graph-rest-1.0)
            *   [Move message](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0)
            *   [Reply to a message](https://learn.microsoft.com/en-us/graph/api/message-reply?view=graph-rest-1.0)
            *   [Reply-all to a message](https://learn.microsoft.com/en-us/graph/api/message-replyall?view=graph-rest-1.0)
            *   [Send draft message](https://learn.microsoft.com/en-us/graph/api/message-send?view=graph-rest-1.0)
            *   [Permanently delete](https://learn.microsoft.com/en-us/graph/api/message-permanentdelete?view=graph-rest-1.0)
            *   Attachments
            *   Open extensions
            *   Extended properties

        *   Attachment
        *   Outlook category
        *   Mail folder
        *   Mail search folder
        *   Message rule
        *   Message trace
        *   Focused Inbox
        *   Extended properties

    *   Notes
    *   People and workplace intelligence
    *   Personal contacts
    *   Reports
    *   Partner billing reports
    *   Search
    *   Security
    *   Sites and lists
    *   Tasks and plans
    *   Teamwork and communications
    *   To-do tasks
    *   Workbooks and charts

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

Ask Learn Ask Learn Focus mode

Table of contents[Read in English](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0&tabs=http)Add to Collections Add to plan[Edit](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/v1.0/api/message-update.md)

* * *

#### Share via

[Facebook](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-update%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dfacebook)[x.com](https://twitter.com/intent/tweet?original_referer=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-update%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dtwitter&tw_p=tweetbutton&url=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-update%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dtwitter)[LinkedIn](https://www.linkedin.com/feed/?shareActive=true&text=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-update%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dlinkedin)[Email](mailto:?subject=%5BShared%20Article%5D%20Update%20message%20-%20Microsoft%20Graph%20v1.0%20%7C%20Microsoft%20Learn&body=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-update%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Demail)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#) or [changing directories](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0).

Update message
==============

Feedback

 Summarize this article for me 

In this article
---------------

1.   [Permissions](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#permissions)
2.   [HTTP request](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#http-request)
3.   [Request headers](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#request-headers)
4.   [Request body](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#request-body)
5.   [Response](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#response)
6.   [Example](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#example)
7.   [Related content](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#related-content)

Show 3 more

Namespace: microsoft.graph

Update the properties of a message object.

This API is available in the following [national cloud deployments](https://learn.microsoft.com/en-us/graph/deployments).

Expand table

| Global service | US Government L4 | US Government L5 (DOD) | China operated by 21Vianet |
| --- | --- | --- | --- |
| ✅ | ✅ | ✅ | ✅ |

[](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#permissions)
Permissions
-----------

One of the following permissions is required to call this API. To learn more, including how to choose permissions, see [Permissions](https://learn.microsoft.com/en-us/graph/permissions-reference).

Expand table

| Permission type | Permissions (from least to most privileged) |
| --- | --- |
| Delegated (work or school account) | Mail.ReadWrite |
| Delegated (personal Microsoft account) | Mail.ReadWrite |
| Application | Mail.ReadWrite |

[](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#http-request)
HTTP request
------------

 HTTP 

Copy

```http
PATCH /me/messages/{id}
PATCH /users/{id | userPrincipalName}/messages/{id}
PATCH /me/mailFolders/{id}/messages/{id}
PATCH /users/{id | userPrincipalName}/mailFolders/{id}/messages/{id}
```

[](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#request-headers)
Request headers
---------------

Expand table

| Name | Type | Description |
| --- | --- | --- |
| Authorization | string | Bearer {token}. Required. Learn more about [authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/auth-concepts). |
| Content-Type | string | Nature of the data in the body of an entity. Required. |

[](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#request-body)
Request body
------------

In the request body, supply the values for relevant fields that should be updated. Existing properties that are not included in the request body will maintain their previous values or be recalculated based on changes to other property values. For best performance you shouldn't include existing values that haven't changed. The following properties can be updated.

Expand table

| Property | Type | Description |
| --- | --- | --- |
| bccRecipients | Recipient | The Bcc recipients for the message. Updatable only if **isDraft** = `true`. |
| body | ItemBody | The body of the message. Updatable only if **isDraft** = `true`. |
| categories | String collection | The categories associated with the message. |
| ccRecipients | Recipient collection | The Cc recipients for the message. Updatable only if **isDraft** = `true`. |
| flag | [followupFlag](https://learn.microsoft.com/en-us/graph/api/resources/followupflag?view=graph-rest-1.0) | The flag value that indicates the status, start date, due date, or completion date for the message. |
| from | Recipient | The mailbox owner and sender of the message. Must correspond to the actual mailbox used. |
| importance | String | The importance of the message. The possible values are: `Low`, `Normal`, `High`. |
| inferenceClassification | String | The classification of the message for the user, based on inferred relevance or importance, or on an explicit override. The possible values are: `focused` or `other`. |
| internetMessageId | String | The message ID in the format specified by [RFC2822](https://www.ietf.org/rfc/rfc2822.txt). Updatable only if **isDraft** = `true`. |
| isDeliveryReceiptRequested | Boolean | Indicates whether a read receipt is requested for the message. |
| isRead | Boolean | Indicates whether the message has been read. |
| isReadReceiptRequested | Boolean | Indicates whether a read receipt is requested for the message. |
| multiValueExtendedProperties | [multiValueLegacyExtendedProperty](https://learn.microsoft.com/en-us/graph/api/resources/multivaluelegacyextendedproperty?view=graph-rest-1.0) collection | The collection of multi-value extended properties defined for the message. Nullable. Updatable only if **isDraft** = `true`. |
| replyTo | Recipient collection | The email addresses to use when replying. Updatable only if **isDraft** = `true`. |
| sender | Recipient | The account that is actually used to generate the message. Updatable when sending a message from a [shared mailbox](https://learn.microsoft.com/en-us/exchange/collaboration/shared-mailboxes/shared-mailboxes), or sending a message as a [delegate](https://support.office.com/en-us/article/allow-someone-else-to-manage-your-mail-and-calendar-41c40c04-3bd1-4d22-963a-28eafec25926). In any case, the value must correspond to the actual mailbox used. |
| singleValueExtendedProperties | [singleValueLegacyExtendedProperty](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0) collection | The collection of single-value extended properties defined for the message. Nullable. Updatable only if **isDraft** = `true`. |
| subject | String | The subject of the message. Updatable only if **isDraft** = `true`. |
| toRecipients | Recipient collection | The To recipients for the message. Updatable only if **isDraft** = `true`. |

Since the **message** resource supports [extensions](https://learn.microsoft.com/en-us/graph/extensibility-overview), you can use the `PATCH` operation to add, update, or delete your own app-specific data in custom properties of an extension in an existing **message** instance.

[](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#response)
Response
--------

If successful, this method returns a `200 OK` response code and updated [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0) object in the response body.

[](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#example)
Example
-------

[](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#request)
##### Request

The following example shows a request.

*   [HTTP](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#tabpanel_1_http)
*   [C#](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#tabpanel_1_csharp)
*   [Go](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#tabpanel_1_go)
*   [Java](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#tabpanel_1_java)
*   [JavaScript](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#tabpanel_1_javascript)
*   [PHP](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#tabpanel_1_php)
*   [PowerShell](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#tabpanel_1_powershell)
*   [Python](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#tabpanel_1_python)

 HTTP 

Copy

```http
PATCH https://graph.microsoft.com/v1.0/me/messages/{id}
Content-type: application/json

{
  "subject": "subject-value",
  "body": {
    "contentType": "",
    "content": "content-value"
  },
  "inferenceClassification": "other"
}
```

 C# 

Copy

```csharp
// Code snippets are only available for the latest version. Current version is 5.x

// Dependencies
using Microsoft.Graph.Models;

var requestBody = new Message
{
	Subject = "subject-value",
	Body = new ItemBody
	{
		ContentType = BodyType.Text,
		Content = "content-value",
	},
	InferenceClassification = InferenceClassificationType.Other,
};

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=csharp
var result = await graphClient.Me.Messages["{message-id}"].PatchAsync(requestBody);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Go 

Copy

```go
// Code snippets are only available for the latest major version. Current major version is $v1.*

// Dependencies
import (
	  "context"
	  msgraphsdk "github.com/microsoftgraph/msgraph-sdk-go"
	  graphmodels "github.com/microsoftgraph/msgraph-sdk-go/models"
	  //other-imports
)

requestBody := graphmodels.NewMessage()
subject := "subject-value"
requestBody.SetSubject(&subject) 
body := graphmodels.NewItemBody()
contentType := graphmodels.TEXT_BODYTYPE 
body.SetContentType(&contentType) 
content := "content-value"
body.SetContent(&content) 
requestBody.SetBody(body)
inferenceClassification := graphmodels.OTHER_INFERENCECLASSIFICATIONTYPE 
requestBody.SetInferenceClassification(&inferenceClassification) 

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=go
messages, err := graphClient.Me().Messages().ByMessageId("message-id").Patch(context.Background(), requestBody, nil)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Java 

Copy

```java
// Code snippets are only available for the latest version. Current version is 6.x

GraphServiceClient graphClient = new GraphServiceClient(requestAdapter);

Message message = new Message();
message.setSubject("subject-value");
ItemBody body = new ItemBody();
body.setContentType(BodyType.Text);
body.setContent("content-value");
message.setBody(body);
message.setInferenceClassification(InferenceClassificationType.Other);
Message result = graphClient.me().messages().byMessageId("{message-id}").patch(message);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 JavaScript 

Copy

```javascript
const options = {
	authProvider,
};

const client = Client.init(options);

const message = {
  subject: 'subject-value',
  body: {
    contentType: '',
    content: 'content-value'
  },
  inferenceClassification: 'other'
};

await client.api('/me/messages/{id}')
	.update(message);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PHP 

Copy

```php
<?php
use Microsoft\Graph\GraphServiceClient;
use Microsoft\Graph\Generated\Models\Message;
use Microsoft\Graph\Generated\Models\ItemBody;
use Microsoft\Graph\Generated\Models\BodyType;
use Microsoft\Graph\Generated\Models\InferenceClassificationType;

$graphServiceClient = new GraphServiceClient($tokenRequestContext, $scopes);

$requestBody = new Message();
$requestBody->setSubject('subject-value');
$body = new ItemBody();
$body->setContentType(new BodyType('text'));
$body->setContent('content-value');
$requestBody->setBody($body);
$requestBody->setInferenceClassification(new InferenceClassificationType('other'));

$result = $graphServiceClient->me()->messages()->byMessageId('message-id')->patch($requestBody)->wait();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PowerShell 

Copy

```powershell
Import-Module Microsoft.Graph.Mail

$params = @{
	subject = "subject-value"
	body = @{
		contentType = ""
		content = "content-value"
	}
	inferenceClassification = "other"
}

# A UPN can also be used as -UserId.
Update-MgUserMessage -UserId $userId -MessageId $messageId -BodyParameter $params
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Python 

Copy

```python
# Code snippets are only available for the latest version. Current version is 1.x
from msgraph import GraphServiceClient
from msgraph.generated.models.message import Message
from msgraph.generated.models.item_body import ItemBody
from msgraph.generated.models.body_type import BodyType
from msgraph.generated.models.inference_classification_type import InferenceClassificationType
# To initialize your graph_client, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=python
request_body = Message(
	subject = "subject-value",
	body = ItemBody(
		content_type = BodyType.Text,
		content = "content-value",
	),
	inference_classification = InferenceClassificationType.Other,
)

result = await graph_client.me.messages.by_message_id('message-id').patch(request_body)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

[](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#response-1)
##### Response

The following example shows the response. Note: The response object shown here might be shortened for readability.

 HTTP 

Copy

```http
HTTP/1.1 200 OK
Content-type: application/json

{
  "receivedDateTime": "datetime-value",
  "sentDateTime": "datetime-value",
  "hasAttachments": true,
  "subject": "subject-value",
  "body": {
    "contentType": "",
    "content": "content-value"
  },
  "bodyPreview": "bodyPreview-value",
  "inferenceClassification": "other"
}
```

[](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#related-content)
Related content
---------------

*   [Add custom data to resources using extensions](https://learn.microsoft.com/en-us/graph/extensibility-overview)
*   [Add custom data to users using open extensions (preview)](https://learn.microsoft.com/en-us/graph/extensibility-open-users)

* * *

Feedback
--------

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

* * *

Additional resources
--------------------

Events

[AI Apps & Agents Dev Days](https://aka.ms/AIAppsandAgentsLearn)

Mar 16, 8 AM - Mar 16, 8 AM

Experiment with what's next in AI-driven apps and agent design

[Register now](https://aka.ms/AIAppsandAgentsLearn)

* * *

*   Last updated on 03/14/2026

In this article
---------------

1.   [Permissions](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#permissions)
2.   [HTTP request](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#http-request)
3.   [Request headers](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#request-headers)
4.   [Request body](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#request-body)
5.   [Response](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#response)
6.   [Example](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#example)
7.   [Related content](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#related-content)

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

Ask Learn
---------

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-update%3Fview%3Dgraph-rest-1.0)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0
---
Title: message: move - Microsoft Graph v1.0

URL Source: https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0

Published Time: Wed, 23 Jul 2025 10:08:02 GMT

Markdown Content:
message: move - Microsoft Graph v1.0 | Microsoft Learn
===============

[Skip to main content](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#main)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#)

Microsoft Build 2026
--------------------

June 2-3, 2026

Go deep on real code and real systems in San Francisco and online

[Learn more](https://aka.ms/MSBuild_FY26_BN_MSLearn_Hero)

Dismiss alert

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#)

![Image 1](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0)

![Image 2](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#)

![Image 3](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0)

![Image 4](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#)

[Microsoft Graph](https://learn.microsoft.com/en-us/graph/)
*   [Guides](https://learn.microsoft.com/en-us/graph/overview)
*   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
*   Resources
    *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
    *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
    *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
    *   [Community calls](https://aka.ms/M365DevCalls)
    *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
    *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
    *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
    *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
    *   [Support](https://developer.microsoft.com/en-us/graph/support)
    *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
    *   Developer program
        *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
        *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
        *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
        *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

*   More
    *   [Guides](https://learn.microsoft.com/en-us/graph/overview)
    *   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
    *   Resources
        *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
        *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
        *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
        *   [Community calls](https://aka.ms/M365DevCalls)
        *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
        *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
        *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
        *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
        *   [Support](https://developer.microsoft.com/en-us/graph/support)
        *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
        *   Developer program
            *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
            *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
            *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
            *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

[Download SDKs](https://learn.microsoft.com/graph/sdks/sdks-overview)[Open Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer)

Version Microsoft Graph REST API v1.0
*   [1.0](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0)
*   [beta](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-beta)

Search 

 Suggestions will filter as you type 

*   [Overview of Microsoft Graph](https://learn.microsoft.com/en-us/graph/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [What's new](https://learn.microsoft.com/en-us/graph/whats-new-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [API changelog](https://developer.microsoft.com/en-us/graph/changelog)
*   [Quick start](https://developer.microsoft.com/en-us/graph/quick-start)
*   [Authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference?view=graph-rest-1.0)
*   [Use the API](https://learn.microsoft.com/en-us/graph/use-the-api?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use SDKs](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use the toolkit](https://learn.microsoft.com/en-us/graph/toolkit/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Deploy with Bicep](https://learn.microsoft.com/en-us/graph/templates?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Known issues](https://developer.microsoft.com/graph/known-issues)
*   [Errors](https://learn.microsoft.com/en-us/graph/errors?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   API v1.0 reference
    *   [Overview](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0&preserve-view=true)
    *   Users
    *   Groups
    *   Applications
    *   Agents
    *   Backup storage
    *   Calendars
        *   [Overview](https://learn.microsoft.com/en-us/graph/api/resources/calendar-overview?view=graph-rest-1.0)
        *   Calendar
        *   Event
        *   Event message
            *   [Event message](https://learn.microsoft.com/en-us/graph/api/resources/eventmessage?view=graph-rest-1.0)
            *   [Get](https://learn.microsoft.com/en-us/graph/api/eventmessage-get?view=graph-rest-1.0)
            *   [Update](https://learn.microsoft.com/en-us/graph/api/eventmessage-update?view=graph-rest-1.0)
            *   [Delete](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0)
            *   [Permanently delete](https://learn.microsoft.com/en-us/graph/api/eventmessage-permanentdelete?view=graph-rest-1.0)
            *   [Copy message](https://learn.microsoft.com/en-us/graph/api/message-copy?view=graph-rest-1.0)
            *   [Create draft to forward message](https://learn.microsoft.com/en-us/graph/api/message-createforward?view=graph-rest-1.0)
            *   [Create draft to reply](https://learn.microsoft.com/en-us/graph/api/message-createreply?view=graph-rest-1.0)
            *   [Create draft to reply-all](https://learn.microsoft.com/en-us/graph/api/message-createreplyall?view=graph-rest-1.0)
            *   [Forward message](https://learn.microsoft.com/en-us/graph/api/message-forward?view=graph-rest-1.0)
            *   [Move message](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0)
            *   [Reply to a message](https://learn.microsoft.com/en-us/graph/api/message-reply?view=graph-rest-1.0)
            *   [Reply-all to a message](https://learn.microsoft.com/en-us/graph/api/message-replyall?view=graph-rest-1.0)
            *   [Send draft message](https://learn.microsoft.com/en-us/graph/api/message-send?view=graph-rest-1.0)
            *   Attachments
            *   Open extensions
            *   Extended properties

        *   Attachment
        *   File attachment
        *   Item attachment
        *   Reference attachment
        *   Calendar group
        *   Calendar permission
        *   Outlook category
        *   Extended properties
        *   Places
        *   Work hours and locations

    *   Change notifications
    *   Compliance
    *   Cross-device experiences
    *   Customer booking
    *   Device and app management
    *   Education
    *   Employee experience
    *   Extensions
    *   External data connections
    *   Files
    *   Identity and access
    *   Mail
    *   Notes
    *   People and workplace intelligence
    *   Personal contacts
    *   Reports
    *   Partner billing reports
    *   Search
    *   Security
    *   Sites and lists
    *   Tasks and plans
    *   Teamwork and communications
    *   To-do tasks
    *   Workbooks and charts

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

Ask Learn Ask Learn Focus mode

Table of contents[Read in English](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0&tabs=http)Add to Collections Add to plan[Edit](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/v1.0/api/message-move.md)

* * *

#### Share via

[Facebook](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-move%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dfacebook)[x.com](https://twitter.com/intent/tweet?original_referer=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-move%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dtwitter&tw_p=tweetbutton&url=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-move%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dtwitter)[LinkedIn](https://www.linkedin.com/feed/?shareActive=true&text=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-move%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dlinkedin)[Email](mailto:?subject=%5BShared%20Article%5D%20message%3A%20move%20-%20Microsoft%20Graph%20v1.0%20%7C%20Microsoft%20Learn&body=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-move%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Demail)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#) or [changing directories](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0).

message: move
=============

Feedback

 Summarize this article for me 

In this article
---------------

1.   [Permissions](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#permissions)
2.   [HTTP request](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#http-request)
3.   [Request headers](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#request-headers)
4.   [Request body](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#request-body)
5.   [Response](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#response)
6.   [Example](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#example)

Show 2 more

Namespace: microsoft.graph

Move a message to another folder within the specified user's mailbox. This creates a new copy of the message in the destination folder and removes the original message.

This API is available in the following [national cloud deployments](https://learn.microsoft.com/en-us/graph/deployments).

Expand table

| Global service | US Government L4 | US Government L5 (DOD) | China operated by 21Vianet |
| --- | --- | --- | --- |
| ✅ | ✅ | ✅ | ✅ |

[](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#permissions)
Permissions
-----------

Choose the permission or permissions marked as least privileged for this API. Use a higher privileged permission or permissions [only if your app requires it](https://learn.microsoft.com/en-us/graph/permissions-overview#best-practices-for-using-microsoft-graph-permissions). For details about delegated and application permissions, see [Permission types](https://learn.microsoft.com/en-us/graph/permissions-overview#permission-types). To learn more about these permissions, see the [permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference).

Expand table

| Permission type | Least privileged permissions | Higher privileged permissions |
| --- | --- | --- |
| Delegated (work or school account) | Mail.ReadWrite | Not available. |
| Delegated (personal Microsoft account) | Mail.ReadWrite | Not available. |
| Application | Mail.ReadWrite | Not available. |

[](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#http-request)
HTTP request
------------

 HTTP 

Copy

```http
POST /me/messages/{id}/move
POST /users/{id | userPrincipalName}/messages/{id}/move
POST /me/mailFolders/{id}/messages/{id}/move
POST /users/{id | userPrincipalName}/mailFolders/{id}/messages/{id}/move
```

[](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#request-headers)
Request headers
---------------

Expand table

| Header | Value |
| --- | --- |
| Authorization | `Bearer {token}`. Required. |
| Content-Type | `application/json`. Required. |

[](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#request-body)
Request body
------------

In the request body, provide a JSON object with the following parameters.

Expand table

| Parameter | Type | Description |
| --- | --- | --- |
| destinationId | String | The destination folder ID, or a well-known folder name. For a list of supported well-known folder names, see [mailFolder resource type](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0). |

[](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#response)
Response
--------

If successful, this method returns `201 Created` response code and a [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0) resource in the response body.

[](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#example)
Example
-------

Here is an example of how to call this API.

[](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#request)
##### Request

The following request moves the specified message to the Deleted Items folder, identified by its well-known folder name `deleteditems`.

*   [HTTP](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#tabpanel_1_http)
*   [C#](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#tabpanel_1_csharp)
*   [Go](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#tabpanel_1_go)
*   [Java](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#tabpanel_1_java)
*   [JavaScript](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#tabpanel_1_javascript)
*   [PHP](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#tabpanel_1_php)
*   [PowerShell](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#tabpanel_1_powershell)
*   [Python](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#tabpanel_1_python)

 HTTP 

Copy

```http
POST https://graph.microsoft.com/v1.0/me/messages/AAMkADhAAATs28OAAA=/move
Content-type: application/json

{
  "destinationId": "deleteditems"
}
```

 C# 

Copy

```csharp
// Code snippets are only available for the latest version. Current version is 5.x

// Dependencies
using Microsoft.Graph.Me.Messages.Item.Move;

var requestBody = new MovePostRequestBody
{
	DestinationId = "deleteditems",
};

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=csharp
var result = await graphClient.Me.Messages["{message-id}"].Move.PostAsync(requestBody);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Go 

Copy

```go
// Code snippets are only available for the latest major version. Current major version is $v1.*

// Dependencies
import (
	  "context"
	  msgraphsdk "github.com/microsoftgraph/msgraph-sdk-go"
	  graphusers "github.com/microsoftgraph/msgraph-sdk-go/users"
	  //other-imports
)

requestBody := graphusers.NewItemMovePostRequestBody()
destinationId := "deleteditems"
requestBody.SetDestinationId(&destinationId) 

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=go
move, err := graphClient.Me().Messages().ByMessageId("message-id").Move().Post(context.Background(), requestBody, nil)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Java 

Copy

```java
// Code snippets are only available for the latest version. Current version is 6.x

GraphServiceClient graphClient = new GraphServiceClient(requestAdapter);

com.microsoft.graph.users.item.messages.item.move.MovePostRequestBody movePostRequestBody = new com.microsoft.graph.users.item.messages.item.move.MovePostRequestBody();
movePostRequestBody.setDestinationId("deleteditems");
var result = graphClient.me().messages().byMessageId("{message-id}").move().post(movePostRequestBody);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 JavaScript 

Copy

```javascript
const options = {
	authProvider,
};

const client = Client.init(options);

const message = {
  destinationId: 'deleteditems'
};

await client.api('/me/messages/AAMkADhAAATs28OAAA=/move')
	.post(message);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PHP 

Copy

```php
<?php
use Microsoft\Graph\GraphServiceClient;
use Microsoft\Graph\Generated\Users\Item\Messages\Item\Move\MovePostRequestBody;

$graphServiceClient = new GraphServiceClient($tokenRequestContext, $scopes);

$requestBody = new MovePostRequestBody();
$requestBody->setDestinationId('deleteditems');

$result = $graphServiceClient->me()->messages()->byMessageId('message-id')->move()->post($requestBody)->wait();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PowerShell 

Copy

```powershell
Import-Module Microsoft.Graph.Mail

$params = @{
	destinationId = "deleteditems"
}

# A UPN can also be used as -UserId.
Move-MgUserMessage -UserId $userId -MessageId $messageId -BodyParameter $params
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Python 

Copy

```python
# Code snippets are only available for the latest version. Current version is 1.x
from msgraph import GraphServiceClient
from msgraph.generated.users.item.messages.item.move.move_post_request_body import MovePostRequestBody
# To initialize your graph_client, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=python
request_body = MovePostRequestBody(
	destination_id = "deleteditems",
)

result = await graph_client.me.messages.by_message_id('message-id').move.post(request_body)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

[](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#response-1)
##### Response

The following example shows the response.

> **Note:**The response object shown here might be shortened for readability.

 HTTP 

Copy

```http
HTTP/1.1 201 Created
Content-type: application/json

{
    "@odata.context":"https://graph.microsoft.com/v1.0/$metadata#message",
    "@odata.type":"#microsoft.graph.message",
    "@odata.etag":"W/\"FwAAABYAAAC4ofQHEIqCSbQPot83AFcbAAAW/0tB\"",
    "id":"AAMkADhAAAW-VPeAAA=",
    "createdDateTime":"2018-08-12T08:43:22Z",
    "lastModifiedDateTime":"2018-08-15T19:47:54Z",
    "changeKey":"FwAAABYAAAC4ofQHEIqCSbQPot83AFcbAAAW/0tB",
    "categories":[

    ],
    "receivedDateTime":"2018-08-12T08:43:22Z",
    "sentDateTime":"2018-08-12T08:43:20Z",
    "hasAttachments":false,
    "internetMessageId":"<00535324-5988-4b6a-b9af-d44cf2d0b691@MWHPR2201MB1022.namprd22.prod.outlook.com>",
    "subject":"Undeliverable: Meet for lunch?",
    "bodyPreview":"Delivery has failed to these recipients or groups:\r\n\r\nfannyd@contoso.com (fannyd@contoso.com)\r\nYour message couldn't be delivered. Despite repeated attempts to deliver your message, querying the Domain Name System (DNS) for the rec",
    "importance":"normal",
    "parentFolderId":"AAMkADhAAAAAAEKAAA=",
    "conversationId":"AAQkADhJzfbkARFhe5kKhjihSA=",
    "isDeliveryReceiptRequested":null,
    "isReadReceiptRequested":false,
    "isRead":false,
    "isDraft":false,
    "webLink":"https://outlook.office365.com/owa/?ItemID=AAMkADhAAAW%2FVPeAAA%3D&exvsurl=1&viewmodel=ReadMessageItem",
    "inferenceClassification":"focused",
    "body":{
        "contentType":"html",
        "content":"<html></html>"
    },
    "sender":{
        "emailAddress":{
            "name":"Microsoft Outlook",
            "address":"MicrosoftExchange329e71ec88ae4615bbc36ab6ce41109e@contoso.com"
        }
    },
    "from":{
        "emailAddress":{
            "name":"Microsoft Outlook",
            "address":"MicrosoftExchange329e71ec88ae4615bbc36ab6ce41109e@contoso.com"
        }
    },
    "toRecipients":[
        {
            "emailAddress":{
                "name":"fannyd@contoso.com",
                "address":"fannyd@contoso.com"
            }
        },
        {
            "emailAddress":{
                "name":"danas@contoso.com",
                "address":"danas@contoso.com"
            }
        }
    ],
    "ccRecipients":[

    ],
    "bccRecipients":[

    ],
    "replyTo":[

    ],
    "flag":{
        "flagStatus":"notFlagged"
    }
}
```

* * *

Feedback
--------

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

* * *

Additional resources
--------------------

Events

[AI Apps & Agents Dev Days](https://aka.ms/AIAppsandAgentsLearn)

Mar 16, 8 AM - Mar 16, 8 AM

Experiment with what's next in AI-driven apps and agent design

[Register now](https://aka.ms/AIAppsandAgentsLearn)

* * *

*   Last updated on 04/04/2024

In this article
---------------

1.   [Permissions](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#permissions)
2.   [HTTP request](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#http-request)
3.   [Request headers](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#request-headers)
4.   [Request body](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#request-body)
5.   [Response](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#response)
6.   [Example](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#example)

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

Ask Learn
---------

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-move%3Fview%3Dgraph-rest-1.0)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0
---
Title: Delete message - Microsoft Graph v1.0

URL Source: https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0

Markdown Content:
Delete message - Microsoft Graph v1.0 | Microsoft Learn
===============

[Skip to main content](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#main)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#)

Microsoft Build 2026
--------------------

June 2-3, 2026

Go deep on real code and real systems in San Francisco and online

[Learn more](https://aka.ms/MSBuild_FY26_BN_MSLearn_Hero)

Dismiss alert

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#)

![Image 1](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0)

![Image 2](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#)

![Image 3](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0)

![Image 4](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#)

[Microsoft Graph](https://learn.microsoft.com/en-us/graph/)
*   [Guides](https://learn.microsoft.com/en-us/graph/overview)
*   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
*   Resources
    *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
    *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
    *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
    *   [Community calls](https://aka.ms/M365DevCalls)
    *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
    *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
    *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
    *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
    *   [Support](https://developer.microsoft.com/en-us/graph/support)
    *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
    *   Developer program
        *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
        *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
        *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
        *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

*   More
    *   [Guides](https://learn.microsoft.com/en-us/graph/overview)
    *   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
    *   Resources
        *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
        *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
        *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
        *   [Community calls](https://aka.ms/M365DevCalls)
        *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
        *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
        *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
        *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
        *   [Support](https://developer.microsoft.com/en-us/graph/support)
        *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
        *   Developer program
            *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
            *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
            *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
            *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

[Download SDKs](https://learn.microsoft.com/graph/sdks/sdks-overview)[Open Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer)

Version

Search 

 Suggestions will filter as you type 

*   [Overview of Microsoft Graph](https://learn.microsoft.com/en-us/graph/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [What's new](https://learn.microsoft.com/en-us/graph/whats-new-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [API changelog](https://developer.microsoft.com/en-us/graph/changelog)
*   [Quick start](https://developer.microsoft.com/en-us/graph/quick-start)
*   [Authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference?view=graph-rest-1.0)
*   [Use the API](https://learn.microsoft.com/en-us/graph/use-the-api?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use SDKs](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use the toolkit](https://learn.microsoft.com/en-us/graph/toolkit/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Deploy with Bicep](https://learn.microsoft.com/en-us/graph/templates?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Known issues](https://developer.microsoft.com/graph/known-issues)
*   [Errors](https://learn.microsoft.com/en-us/graph/errors?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   API v1.0 reference
    *   [Overview](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0&preserve-view=true)
    *   Users
    *   Groups
    *   Applications
    *   Agents
    *   Backup storage
    *   Calendars
        *   [Overview](https://learn.microsoft.com/en-us/graph/api/resources/calendar-overview?view=graph-rest-1.0)
        *   Calendar
        *   Event
        *   Event message
            *   [Event message](https://learn.microsoft.com/en-us/graph/api/resources/eventmessage?view=graph-rest-1.0)
            *   [Get](https://learn.microsoft.com/en-us/graph/api/eventmessage-get?view=graph-rest-1.0)
            *   [Update](https://learn.microsoft.com/en-us/graph/api/eventmessage-update?view=graph-rest-1.0)
            *   [Delete](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0)
            *   [Permanently delete](https://learn.microsoft.com/en-us/graph/api/eventmessage-permanentdelete?view=graph-rest-1.0)
            *   [Copy message](https://learn.microsoft.com/en-us/graph/api/message-copy?view=graph-rest-1.0)
            *   [Create draft to forward message](https://learn.microsoft.com/en-us/graph/api/message-createforward?view=graph-rest-1.0)
            *   [Create draft to reply](https://learn.microsoft.com/en-us/graph/api/message-createreply?view=graph-rest-1.0)
            *   [Create draft to reply-all](https://learn.microsoft.com/en-us/graph/api/message-createreplyall?view=graph-rest-1.0)
            *   [Forward message](https://learn.microsoft.com/en-us/graph/api/message-forward?view=graph-rest-1.0)
            *   [Move message](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0)
            *   [Reply to a message](https://learn.microsoft.com/en-us/graph/api/message-reply?view=graph-rest-1.0)
            *   [Reply-all to a message](https://learn.microsoft.com/en-us/graph/api/message-replyall?view=graph-rest-1.0)
            *   [Send draft message](https://learn.microsoft.com/en-us/graph/api/message-send?view=graph-rest-1.0)
            *   Attachments
            *   Open extensions
            *   Extended properties

        *   Attachment
        *   File attachment
        *   Item attachment
        *   Reference attachment
        *   Calendar group
        *   Calendar permission
        *   Outlook category
        *   Extended properties
        *   Places
        *   Work hours and locations

    *   Change notifications
    *   Compliance
    *   Cross-device experiences
    *   Customer booking
    *   Device and app management
    *   Education
    *   Employee experience
    *   Extensions
    *   External data connections
    *   Files
    *   Identity and access
    *   Mail
    *   Notes
    *   People and workplace intelligence
    *   Personal contacts
    *   Reports
    *   Partner billing reports
    *   Search
    *   Security
    *   Sites and lists
    *   Tasks and plans
    *   Teamwork and communications
    *   To-do tasks
    *   Workbooks and charts

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

Ask Learn Ask Learn Focus mode

Table of contents[Read in English](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0&tabs=http)Add to Collections Add to plan[Edit](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/v1.0/api/message-delete.md)

* * *

#### Share via

[Facebook](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-delete%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dfacebook)[x.com](https://twitter.com/intent/tweet?original_referer=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-delete%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dtwitter&tw_p=tweetbutton&url=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-delete%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dtwitter)[LinkedIn](https://www.linkedin.com/feed/?shareActive=true&text=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-delete%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dlinkedin)[Email](mailto:?subject=%5BShared%20Article%5D%20Delete%20message%20-%20Microsoft%20Graph%20v1.0%20%7C%20Microsoft%20Learn&body=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-delete%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Demail)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#) or [changing directories](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0).

Delete message
==============

Feedback

 Summarize this article for me 

In this article
---------------

1.   [Permissions](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#permissions)
2.   [HTTP request](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#http-request)
3.   [Request headers](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#request-headers)
4.   [Request body](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#request-body)
5.   [Response](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#response)
6.   [Example](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#example)

Show 2 more

Namespace: microsoft.graph

Delete a message in the specified user's mailbox, or delete a relationship of the message.

> **Note** You may not be able to delete items in the recoverable items deletions folder (represented by the [well-known folder name](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0)`recoverableitemsdeletions`). See [Deleted item retention](https://learn.microsoft.com/en-us/exchange/policy-and-compliance/recoverable-items-folder/recoverable-items-folder#deleted-item-retention) and [Clean up deleted items](https://learn.microsoft.com/en-us/exchange/policy-and-compliance/recoverable-items-folder/clean-up-deleted-items) for more information.

This API is available in the following [national cloud deployments](https://learn.microsoft.com/en-us/graph/deployments).

Expand table

| Global service | US Government L4 | US Government L5 (DOD) | China operated by 21Vianet |
| --- | --- | --- | --- |
| ✅ | ✅ | ✅ | ✅ |

[](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#permissions)
Permissions
-----------

Choose the permission or permissions marked as least privileged for this API. Use a higher privileged permission or permissions [only if your app requires it](https://learn.microsoft.com/en-us/graph/permissions-overview#best-practices-for-using-microsoft-graph-permissions). For details about delegated and application permissions, see [Permission types](https://learn.microsoft.com/en-us/graph/permissions-overview#permission-types). To learn more about these permissions, see the [permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference).

Expand table

| Permission type | Least privileged permissions | Higher privileged permissions |
| --- | --- | --- |
| Delegated (work or school account) | Mail.ReadWrite | Not available. |
| Delegated (personal Microsoft account) | Mail.ReadWrite | Not available. |
| Application | Mail.ReadWrite | Not available. |

[](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#http-request)
HTTP request
------------

 HTTP 

Copy

```http
DELETE /me/messages/{id}
DELETE /users/{id | userPrincipalName}/messages/{id}
DELETE /me/mailFolders/{id}/messages/{id}
DELETE /users/{id | userPrincipalName}/mailFolders/{id}/messages/{id}
```

[](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#request-headers)
Request headers
---------------

Expand table

| Name | Type | Description |
| --- | --- | --- |
| Authorization | string | Bearer {token}. Required. Learn more about [authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/auth-concepts). |

[](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#request-body)
Request body
------------

Don't supply a request body for this method.

[](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#response)
Response
--------

If successful, this method returns `204 No Content` response code. It doesn't return anything in the response body.

[](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#example)
Example
-------

[](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#request)
##### Request

The following example shows a request.

*   [HTTP](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#tabpanel_1_http)
*   [C#](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#tabpanel_1_csharp)
*   [Go](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#tabpanel_1_go)
*   [Java](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#tabpanel_1_java)
*   [JavaScript](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#tabpanel_1_javascript)
*   [PHP](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#tabpanel_1_php)
*   [PowerShell](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#tabpanel_1_powershell)
*   [Python](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#tabpanel_1_python)

 HTTP 

Copy

```http
DELETE https://graph.microsoft.com/v1.0/me/messages/{id}
```

 C# 

Copy

```csharp
// Code snippets are only available for the latest version. Current version is 5.x

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=csharp
await graphClient.Me.Messages["{message-id}"].DeleteAsync();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Go 

Copy

```go
// Code snippets are only available for the latest major version. Current major version is $v1.*

// Dependencies
import (
	  "context"
	  msgraphsdk "github.com/microsoftgraph/msgraph-sdk-go"
	  //other-imports
)

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=go
graphClient.Me().Messages().ByMessageId("message-id").Delete(context.Background(), nil)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Java 

Copy

```java
// Code snippets are only available for the latest version. Current version is 6.x

GraphServiceClient graphClient = new GraphServiceClient(requestAdapter);

graphClient.me().messages().byMessageId("{message-id}").delete();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 JavaScript 

Copy

```javascript
const options = {
	authProvider,
};

const client = Client.init(options);

await client.api('/me/messages/{id}')
	.delete();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PHP 

Copy

```php
<?php
use Microsoft\Graph\GraphServiceClient;

$graphServiceClient = new GraphServiceClient($tokenRequestContext, $scopes);

$graphServiceClient->me()->messages()->byMessageId('message-id')->delete()->wait();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PowerShell 

Copy

```powershell
Import-Module Microsoft.Graph.Mail

# A UPN can also be used as -UserId.
Remove-MgUserMessage -UserId $userId -MessageId $messageId
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Python 

Copy

```python
# Code snippets are only available for the latest version. Current version is 1.x
from msgraph import GraphServiceClient
# To initialize your graph_client, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=python

await graph_client.me.messages.by_message_id('message-id').delete()
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

[](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#response-1)
##### Response

The following example shows the response.

 HTTP 

Copy

```http
HTTP/1.1 204 No Content
```

* * *

Feedback
--------

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

* * *

Additional resources
--------------------

Events

[AI Apps & Agents Dev Days](https://aka.ms/AIAppsandAgentsLearn)

Mar 16, 8 AM - Mar 16, 8 AM

Experiment with what's next in AI-driven apps and agent design

[Register now](https://aka.ms/AIAppsandAgentsLearn)

* * *

*   Last updated on 07/23/2025

In this article
---------------

1.   [Permissions](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#permissions)
2.   [HTTP request](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#http-request)
3.   [Request headers](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#request-headers)
4.   [Request body](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#request-body)
5.   [Response](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#response)
6.   [Example](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#example)

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

Ask Learn
---------

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-delete%3Fview%3Dgraph-rest-1.0)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0
---
Title: message: delta - Microsoft Graph v1.0

URL Source: https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0

Published Time: Mon, 29 Dec 2025 21:34:40 GMT

Markdown Content:
message: delta - Microsoft Graph v1.0 | Microsoft Learn
===============

[Skip to main content](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#main)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#)

Microsoft Build 2026
--------------------

June 2-3, 2026

Go deep on real code and real systems in San Francisco and online

[Learn more](https://aka.ms/MSBuild_FY26_BN_MSLearn_Hero)

Dismiss alert

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#)

![Image 1](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0)

![Image 2](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#)

![Image 3](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0)

![Image 4](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#)

[Microsoft Graph](https://learn.microsoft.com/en-us/graph/)
*   [Guides](https://learn.microsoft.com/en-us/graph/overview)
*   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
*   Resources
    *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
    *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
    *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
    *   [Community calls](https://aka.ms/M365DevCalls)
    *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
    *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
    *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
    *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
    *   [Support](https://developer.microsoft.com/en-us/graph/support)
    *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
    *   Developer program
        *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
        *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
        *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
        *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

*   More
    *   [Guides](https://learn.microsoft.com/en-us/graph/overview)
    *   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
    *   Resources
        *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
        *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
        *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
        *   [Community calls](https://aka.ms/M365DevCalls)
        *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
        *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
        *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
        *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
        *   [Support](https://developer.microsoft.com/en-us/graph/support)
        *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
        *   Developer program
            *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
            *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
            *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
            *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

[Download SDKs](https://learn.microsoft.com/graph/sdks/sdks-overview)[Open Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer)

Version Microsoft Graph REST API v1.0
*   [1.0](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0)
*   [beta](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-beta)

Search 

 Suggestions will filter as you type 

*   [Overview of Microsoft Graph](https://learn.microsoft.com/en-us/graph/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [What's new](https://learn.microsoft.com/en-us/graph/whats-new-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [API changelog](https://developer.microsoft.com/en-us/graph/changelog)
*   [Quick start](https://developer.microsoft.com/en-us/graph/quick-start)
*   [Authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference?view=graph-rest-1.0)
*   [Use the API](https://learn.microsoft.com/en-us/graph/use-the-api?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use SDKs](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use the toolkit](https://learn.microsoft.com/en-us/graph/toolkit/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Deploy with Bicep](https://learn.microsoft.com/en-us/graph/templates?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Known issues](https://developer.microsoft.com/graph/known-issues)
*   [Errors](https://learn.microsoft.com/en-us/graph/errors?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   API v1.0 reference
    *   [Overview](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0&preserve-view=true)
    *   Users
    *   Groups
    *   Applications
    *   Agents
    *   Backup storage
    *   Calendars
    *   Change notifications
    *   Compliance
    *   Cross-device experiences
    *   Customer booking
    *   Device and app management
    *   Education
    *   Employee experience
    *   Extensions
    *   External data connections
    *   Files
    *   Identity and access
    *   Mail
        *   [Overview](https://learn.microsoft.com/en-us/graph/api/resources/mail-api-overview?view=graph-rest-1.0)
        *   Message
            *   [Message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0)
            *   [List messages](https://learn.microsoft.com/en-us/graph/api/user-list-messages?view=graph-rest-1.0)
            *   [Create draft message](https://learn.microsoft.com/en-us/graph/api/user-post-messages?view=graph-rest-1.0)
            *   [Get message](https://learn.microsoft.com/en-us/graph/api/message-get?view=graph-rest-1.0)
            *   [Update message](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0)
            *   [Delete message](https://learn.microsoft.com/en-us/graph/api/message-delete?view=graph-rest-1.0)
            *   [Copy message](https://learn.microsoft.com/en-us/graph/api/message-copy?view=graph-rest-1.0)
            *   [Create draft to forward message](https://learn.microsoft.com/en-us/graph/api/message-createforward?view=graph-rest-1.0)
            *   [Create draft to reply](https://learn.microsoft.com/en-us/graph/api/message-createreply?view=graph-rest-1.0)
            *   [Create draft to reply-all](https://learn.microsoft.com/en-us/graph/api/message-createreplyall?view=graph-rest-1.0)
            *   [Get message delta](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0)
            *   [Forward message](https://learn.microsoft.com/en-us/graph/api/message-forward?view=graph-rest-1.0)
            *   [Move message](https://learn.microsoft.com/en-us/graph/api/message-move?view=graph-rest-1.0)
            *   [Reply to a message](https://learn.microsoft.com/en-us/graph/api/message-reply?view=graph-rest-1.0)
            *   [Reply-all to a message](https://learn.microsoft.com/en-us/graph/api/message-replyall?view=graph-rest-1.0)
            *   [Send draft message](https://learn.microsoft.com/en-us/graph/api/message-send?view=graph-rest-1.0)
            *   [Permanently delete](https://learn.microsoft.com/en-us/graph/api/message-permanentdelete?view=graph-rest-1.0)
            *   Attachments
            *   Open extensions
            *   Extended properties

        *   Attachment
        *   Outlook category
        *   Mail folder
        *   Mail search folder
        *   Message rule
        *   Message trace
        *   Focused Inbox
        *   Extended properties

    *   Notes
    *   People and workplace intelligence
    *   Personal contacts
    *   Reports
    *   Partner billing reports
    *   Search
    *   Security
    *   Sites and lists
    *   Tasks and plans
    *   Teamwork and communications
    *   To-do tasks
    *   Workbooks and charts

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

Ask Learn Ask Learn Focus mode

Table of contents[Read in English](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0&tabs=http)Add to Collections Add to plan[Edit](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/v1.0/api/message-delta.md)

* * *

#### Share via

[Facebook](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-delta%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dfacebook)[x.com](https://twitter.com/intent/tweet?original_referer=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-delta%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dtwitter&tw_p=tweetbutton&url=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-delta%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dtwitter)[LinkedIn](https://www.linkedin.com/feed/?shareActive=true&text=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-delta%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dlinkedin)[Email](mailto:?subject=%5BShared%20Article%5D%20message%3A%20delta%20-%20Microsoft%20Graph%20v1.0%20%7C%20Microsoft%20Learn&body=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-delta%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Demail)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#) or [changing directories](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0).

message: delta
==============

Feedback

 Summarize this article for me 

In this article
---------------

1.   [Permissions](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#permissions)
2.   [HTTP request](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#http-request)
3.   [Query parameters](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#query-parameters)
4.   [Request headers](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#request-headers)
5.   [Response](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#response)
6.   [Example](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#example)
7.   [Related content](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#related-content)

Show 3 more

Namespace: microsoft.graph

Get a set of messages added, deleted, or updated in a specified folder.

A **delta** function call for messages in a folder is similar to a GET request, except that by appropriately applying [state tokens](https://learn.microsoft.com/en-us/graph/delta-query-overview) in one or more of these calls, you can [query for incremental changes in the messages in that folder](https://learn.microsoft.com/en-us/graph/delta-query-messages). It allows you to maintain and synchronize a local store of a user's messages without having to fetch the entire set of messages from the server every time.

This API is available in the following [national cloud deployments](https://learn.microsoft.com/en-us/graph/deployments).

Expand table

| Global service | US Government L4 | US Government L5 (DOD) | China operated by 21Vianet |
| --- | --- | --- | --- |
| ✅ | ✅ | ✅ | ❌ |

[](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#permissions)
Permissions
-----------

Choose the permission or permissions marked as least privileged for this API. Use a higher privileged permission or permissions [only if your app requires it](https://learn.microsoft.com/en-us/graph/permissions-overview#best-practices-for-using-microsoft-graph-permissions). For details about delegated and application permissions, see [Permission types](https://learn.microsoft.com/en-us/graph/permissions-overview#permission-types). To learn more about these permissions, see the [permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference).

Expand table

| Permission type | Least privileged permissions | Higher privileged permissions |
| --- | --- | --- |
| Delegated (work or school account) | Mail.ReadBasic | Mail.Read, Mail.ReadWrite |
| Delegated (personal Microsoft account) | Mail.ReadBasic | Mail.Read, Mail.ReadWrite |
| Application | Mail.ReadBasic.All | Mail.Read, Mail.ReadWrite |

[](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#http-request)
HTTP request
------------

To get all changes in messages in the specified mailFolder:

 HTTP 

Copy

```http
GET /me/mailFolders/{id}/messages/delta
GET /users/{id}/mailFolders/{id}/messages/delta
```

To specifically get only created, updated, or deleted messages in the specified mailFolder:

 HTTP 

Copy

```http
GET /me/mailFolders/{id}/messages/delta?changeType=created
GET /users/{id}/mailfolders/{id}/messages/delta?changeType=created

GET /me/mailFolders/{id}/messages/delta?changeType=updated
GET /users/{id}/mailFolders/{id}/messages/delta?changeType=updated

GET /me/mailFolders/{id}/messages/delta?changeType=deleted
GET /users/{id}/mailFolders/{id}/messages/delta?changeType=deleted
```

[](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#query-parameters)
Query parameters
----------------

Tracking changes in messages incurs a round of one or more **delta** function calls. If you use any query parameter (other than `$deltatoken` and `$skiptoken`) that is an OData system query option or the custom query option _changeType_, you must specify it in the initial **delta** request. Microsoft Graph automatically encodes any specified parameters into the token portion of the `@odata.nextLink` or `@odata.deltaLink` URL provided in the response. You only need to specify any desired query parameters once upfront. In subsequent requests, simply copy and apply the `@odata.nextLink` or `@odata.deltaLink` URL from the previous response, as that URL already includes the encoded, desired parameters.

Expand table

| Query parameter | Type | Description |
| --- | --- | --- |
| $deltatoken | string | A [state token](https://learn.microsoft.com/en-us/graph/delta-query-overview) returned in the `@odata.deltaLink` URL of the previous **delta** function call for the same message collection, indicating the completion of that round of change tracking. Save and apply the entire `@odata.deltaLink` URL including this token in the first request of the next round of change tracking for that collection. |
| $skiptoken | string | A [state token](https://learn.microsoft.com/en-us/graph/delta-query-overview) returned in the `@odata.nextLink` URL of the previous **delta** function call, indicating there are further changes to be tracked in the same message collection. |
| changeType | string | A custom query option to filter the delta response based on the type of change. Supported values are `created`, `updated`, or `deleted`. |

[](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#odata-query-parameters)
### OData query parameters

*   You can use a `$select` query parameter as in any GET request to specify only the properties your need for best performance. The _id_ property is always returned.
*   Delta query support `$select`, `$top`, and `$expand` for messages.
*   There is limited support for `$filter` and `$orderby`: 
    *   The only supported `$filter` expresssions are `$filter=receivedDateTime+ge+{value}` or `$filter=receivedDateTime+gt+{value}`.
    *   The only supported `$orderby` expression is `$orderby=receivedDateTime+desc`. If you do not include an `$orderby` expression, the return order is not guaranteed.

*   There is no support for `$search`.

Note

Delta queries for messages can return change events that don't match the filter conditions specified in the initial request.

 These include:

*   `@removed` entries with `"reason": "deleted"` when an item is deleted or moved from the folder.
*   Read/unread state changes.

These events do **not** originate from changes to the message itself. They are emitted as part of the folder‑level synchronization process that delta tokens rely on.

 Delta tracking operates at the **collection** level, not the message‑level, and therefore these events are **not filtered out**.

Clients should be prepared to handle such entries to maintain an accurate and fully synchronized local view of the message collection.

[](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#request-headers)
Request headers
---------------

Expand table

| Name | Type | Description |
| --- | --- | --- |
| Authorization | string | Bearer {token}. Required. Learn more about [authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/auth-concepts). |
| Content-Type | string | application/json. Required. |
| Prefer | string | odata.maxpagesize={x}. Optional. |

[](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#response)
Response
--------

If successful, this method returns a `200 OK` response code and [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0) collection object in the response body.

[](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#example)
Example
-------

[](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#request)
##### Request

The following example shows how to make a single **delta** function call, and limit the maximum number of messages in the response body to 2.

To track changes in the messages in a folder, you would make one or more **delta** function calls to get the set of incremental changes since the last delta query. For an example that shows a round of delta query calls, see [Get incremental changes to messages in a folder](https://learn.microsoft.com/en-us/graph/delta-query-messages).

*   [HTTP](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#tabpanel_1_http)
*   [C#](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#tabpanel_1_csharp)
*   [Go](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#tabpanel_1_go)
*   [Java](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#tabpanel_1_java)
*   [JavaScript](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#tabpanel_1_javascript)
*   [PHP](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#tabpanel_1_php)
*   [PowerShell](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#tabpanel_1_powershell)
*   [Python](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#tabpanel_1_python)

 msgraph 

Copy Try It

```msgraph
GET https://graph.microsoft.com/v1.0/me/mailFolders/AAMkAGVmMDEzMTM4LTZmYWUtNDdkNC1hMDZiLTU1OGY5OTZhYmY4OAAuAAAAAAAiQ8W967B7TKBjgx9rVEURAQAiIsqMbYjsT5e-T7KzowPTAAAAAAFNAAA=/messages/delta
Prefer: odata.maxpagesize=2
```

 C# 

Copy

```csharp
// Code snippets are only available for the latest version. Current version is 5.x

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=csharp
var result = await graphClient.Me.MailFolders["{mailFolder-id}"].Messages.Delta.GetAsDeltaGetResponseAsync((requestConfiguration) =>
{
	requestConfiguration.Headers.Add("Prefer", "odata.maxpagesize=2");
});
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Go 

Copy

```go
// Code snippets are only available for the latest major version. Current major version is $v1.*

// Dependencies
import (
	  "context"
	  abstractions "github.com/microsoft/kiota-abstractions-go"
	  msgraphsdk "github.com/microsoftgraph/msgraph-sdk-go"
	  graphusers "github.com/microsoftgraph/msgraph-sdk-go/users"
	  //other-imports
)

headers := abstractions.NewRequestHeaders()
headers.Add("Prefer", "odata.maxpagesize=2")

configuration := &graphusers.MailFoldersItemMessagesDeltaRequestBuilderGetRequestConfiguration{
	Headers: headers,
}

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=go
delta, err := graphClient.Me().MailFolders().ByMailFolderId("mailFolder-id").Messages().Delta().GetAsDeltaGetResponse(context.Background(), configuration)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Java 

Copy

```java
// Code snippets are only available for the latest version. Current version is 6.x

GraphServiceClient graphClient = new GraphServiceClient(requestAdapter);

var result = graphClient.me().mailFolders().byMailFolderId("{mailFolder-id}").messages().delta().get(requestConfiguration -> {
	requestConfiguration.headers.add("Prefer", "odata.maxpagesize=2");
});
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 JavaScript 

Copy

```javascript
const options = {
	authProvider,
};

const client = Client.init(options);

let delta = await client.api('/me/mailFolders/AAMkAGVmMDEzMTM4LTZmYWUtNDdkNC1hMDZiLTU1OGY5OTZhYmY4OAAuAAAAAAAiQ8W967B7TKBjgx9rVEURAQAiIsqMbYjsT5e-T7KzowPTAAAAAAFNAAA=/messages/delta')
	.header('Prefer','odata.maxpagesize=2')
	.get();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PHP 

Copy

```php
<?php
use Microsoft\Graph\GraphServiceClient;
use Microsoft\Graph\Generated\Users\Item\MailFolders\Item\Messages\Delta\DeltaRequestBuilderGetRequestConfiguration;

$graphServiceClient = new GraphServiceClient($tokenRequestContext, $scopes);

$requestConfiguration = new DeltaRequestBuilderGetRequestConfiguration();
$headers = [
		'Prefer' => 'odata.maxpagesize=2',
	];
$requestConfiguration->headers = $headers;

$result = $graphServiceClient->me()->mailFolders()->byMailFolderId('mailFolder-id')->messages()->delta()->get($requestConfiguration)->wait();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PowerShell 

Copy

```powershell
Import-Module Microsoft.Graph.Mail

# A UPN can also be used as -UserId.
Get-MgUserMailFolderMessageDelta -UserId $userId -MailFolderId $mailFolderId
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Python 

Copy

```python
# Code snippets are only available for the latest version. Current version is 1.x
from msgraph import GraphServiceClient
from msgraph.generated.users.item.mail_folders.item.messages.delta.delta_request_builder import DeltaRequestBuilder
from kiota_abstractions.base_request_configuration import RequestConfiguration
# To initialize your graph_client, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=python

request_configuration = RequestConfiguration()
request_configuration.headers.add("Prefer", "odata.maxpagesize=2")

result = await graph_client.me.mail_folders.by_mail_folder_id('mailFolder-id').messages.delta.get(request_configuration = request_configuration)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

[](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#response-1)
##### Response

If the request is successful, the response would include a state token, which is either a _skipToken_ (in an _@odata.nextLink_ response header) or a _deltaToken_ (in an _@odata.deltaLink_ response header). Respectively, they indicate whether you should continue with the round or you have completed getting all the changes for that round.

The response shows a _skipToken_ in an _@odata.nextLink_ response header.

Note: The response object shown here might be shortened for readability.

 HTTP 

Copy

```http
HTTP/1.1 200 OK
Content-type: application/json

{
  "@odata.nextLink":"https://graph.microsoft.com/v1.0/me/mailFolders/{id}/messages/delta?$skiptoken={_skipToken_}",
  "value": [
    {
      "receivedDateTime": "datetime-value",
      "sentDateTime": "datetime-value",
      "hasAttachments": true,
      "internetMessageId": "internetMessageId-value",
      "subject": "subject-value",
      "body": {
        "contentType": "contentType-value",
        "content": "content-value"
      }
    }
  ]
}
```

[](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#related-content)
Related content
---------------

*   [Use delta query to track changes in Microsoft Graph data](https://learn.microsoft.com/en-us/graph/delta-query-overview)
*   [Get incremental changes to messages in a folder](https://learn.microsoft.com/en-us/graph/delta-query-messages)

* * *

Feedback
--------

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

* * *

Additional resources
--------------------

Events

[AI Apps & Agents Dev Days](https://aka.ms/AIAppsandAgentsLearn)

Mar 16, 8 AM - Mar 16, 8 AM

Experiment with what's next in AI-driven apps and agent design

[Register now](https://aka.ms/AIAppsandAgentsLearn)

* * *

*   Last updated on 12/29/2025

In this article
---------------

1.   [Permissions](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#permissions)
2.   [HTTP request](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#http-request)
3.   [Query parameters](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#query-parameters)
4.   [Request headers](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#request-headers)
5.   [Response](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#response)
6.   [Example](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#example)
7.   [Related content](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#related-content)

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

Ask Learn
---------

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/graph/api/message-delta?view=graph-rest-1.0#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fmessage-delta%3Fview%3Dgraph-rest-1.0)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/graph/delta-query-messages?view=graph-rest-1.0
---
Title: Get incremental changes to messages in a folder - Microsoft Graph

URL Source: https://learn.microsoft.com/en-us/graph/delta-query-messages?view=graph-rest-1.0

Markdown Content:
Delta query lets you query for additions, deletions, or updates to messages in a folder by way of a series of [delta](https://learn.microsoft.com/en-us/graph/api/message-delta) function calls. Delta data enables you to maintain and synchronize a local store of a user's messages without having to fetch the entire set of the user's messages from the server every time.

Synchronizing message items in a local store can use the **delta** query for the initial full synchronization and subsequent incremental synchronizations. Typically, you would do an initial full synchronization of all the messages in a folder (for example, the user's Inbox), and then, get incremental changes to that folder periodically.

To get incremental changes of only a certain type - messages that are created, updated, or deleted since the initial sync - do an initial round of synchronization of all the messages in the folder, and then get incremental changes of a specific desired type in subsequent rounds. Specify the desired change type as a query option in the initial **delta** request; Microsoft Graph automatically encodes any OData and custom query options into the @odata.nextLink or @odata.deltaLink provided in the response.

Delta query is a per-folder operation. To track the changes of the messages in a folder hierarchy, you need to track each folder individually.

Tracking message changes in a mail folder typically is a round of one or more GET requests with the **delta** function. The initial GET request is very much like the way you [get messages](https://learn.microsoft.com/en-us/graph/api/user-list-messages), except that you include the **delta** function:

```
GET https://graph.microsoft.com/v1.0/me/mailFolders/{id}/messages/delta
```

A GET request with the **delta** function returns either:

*   A `@odata.nextLink` (that contains a URL with a **delta** function call and a _skipToken_), or
*   A `@odata.deltaLink` (that contains a URL with a **delta** function call and _deltaToken_).

These tokens are [state tokens](https://learn.microsoft.com/en-us/graph/delta-query-overview#state-tokens) that are opaque to the client. To proceed with a round of change tracking, copy and apply the URL returned from the last GET request to the next **delta** function call for the same folder. A `@odata.deltaLink` returned in a response signifies that the current round of change tracking is complete. You can save and use the `@odata.deltaLink` URL when you begin the next round.

The rest of this article includes 2 examples:

*   See [example 1](https://learn.microsoft.com/en-us/graph/delta-query-messages?view=graph-rest-1.0#example-1-synchronize-messages-in-a-folder) to learn how to use the `@odata.nextLink` and `@odata.deltaLink` URLs.
*   See [example 2](https://learn.microsoft.com/en-us/graph/delta-query-messages?view=graph-rest-1.0#example-2-synchronize-messages-in-a-folder-based-on-change-type) to learn how to incrementally get only messages created since the initial round.

*   You can use a `$select` query parameter as in any GET request to specify only the properties your need for best performance. The `id` property is always returned.
*   Delta query support `$select`, `$top`, and `$expand` for messages.
*   There is limited support for `$filter` and `$orderby`: 
    *   The only supported `$filter` expressions are `$filter=receivedDateTime+ge+{value}` or `$filter=receivedDateTime+gt+{value}`.
    *   Applying `$filter` in a delta query returns only up to 5,000 messages.
    *   The only supported `$orderby` expression is `$orderby=receivedDateTime+desc`. If you don't include an `$orderby` expression, the return order isn't guaranteed.

*   There is no support for `$search`.

Additionally, to return only certain type of changes (created, updated or deleted) in the delta query's response, you can optionally filter the desired type of change using a custom query option `changeType`. Possible values are `created`, `updated` or `deleted`.

```
GET /me/mailfolders/{id}/messages/delta?changeType=created
GET /me/mailfolders/{id}/messages/delta?changeType=updated
GET /me/mailfolders/{id}/messages/delta?changeType=deleted
```

Each delta query GET request returns a collection of one or more messages in the response. You can optionally specify the request header, `Prefer: odata.maxpagesize={x}`, to set the maximum number of messages in a response.

The following example shows 2 rounds of synchronization of a specific folder that initially contains 5 messages.

The first round involves a series of 3 requests to synchronize all 5 messages in the folder:

*   [Sample initial request](https://learn.microsoft.com/en-us/graph/delta-query-messages?view=graph-rest-1.0#sample-initial-request) and [response](https://learn.microsoft.com/en-us/graph/delta-query-messages?view=graph-rest-1.0#sample-initial-response)
*   [Sample second request](https://learn.microsoft.com/en-us/graph/delta-query-messages?view=graph-rest-1.0#sample-second-request) and [response](https://learn.microsoft.com/en-us/graph/delta-query-messages?view=graph-rest-1.0#sample-second-response)
*   [Sample third request](https://learn.microsoft.com/en-us/graph/delta-query-messages?view=graph-rest-1.0#sample-third-request) and [final response](https://learn.microsoft.com/en-us/graph/delta-query-messages?view=graph-rest-1.0#sample-third-and-final-response)

After the first round, one of the messages is deleted, and another is marked as read. The [second round](https://learn.microsoft.com/en-us/graph/delta-query-messages?view=graph-rest-1.0#synchronize-messages-in-the-same-folder-in-the-next-round) of synchronization returns only the delta (the deletion and update), without returning the other messages that have remained the same.

In this example, the specified folder is being synchronized for the first time, so the initial sync request doesn't include any state token. This round returns all the messages in that folder.

The first request specifies the following:

*   A `$select` parameter to return the `subject`, `sender`, and `isRead` properties for each message in the response.
*   The [optional request header](https://learn.microsoft.com/en-us/graph/delta-query-messages?view=graph-rest-1.0#optional-request-header), _odata.maxpagesize_, returning 2 messages at a time.

```
GET https://graph.microsoft.com/v1.0/me/mailfolders/AQMkADNkNAAAgEMAAAA/messages/delta?$select=subject,sender,isRead HTTP/1.1
Prefer: odata.maxpagesize=2
```

The response includes two messages and an `@odata.nextLink` response header. The `@odata.nextLink` URL indicates there are more messages in the folder to get.

```
{
  "@odata.context": "https://graph.microsoft.com/v1.0/$metadata#Collection(message)",
  "@odata.nextLink": "https://graph.microsoft.com/v1.0/me/mailfolders('AQMkADNkNAAAgEMAAAA')/messages/delta?$skiptoken=GwcBoTmPuoTQWfcsAbkYM",
  "value": [
    {
      "@odata.type": "#microsoft.graph.message",
      "@odata.etag": "W/\"CQAAABYAAAARn2vdzPFjSbaPPxzjlzOTAAASsKZz\"",
      "subject": "Holiday hours update",
      "isRead": false,
      "sender": {
        "emailAddress": {
          "name": "Dana Swope",
          "address": "danas@contoso.com"
        }
      },
      "id": "AAMkADNkNAAASq35xAAA="
    },
    {
      "@odata.type": "#microsoft.graph.message",
      "@odata.etag": "W/\"CQAAABYAAAARn2vdzPFjSbaPPxzjlzOTAAAEfYB/\"",
      "subject": "Holiday promotion sale",
      "isRead": true,
      "sender": {
        "emailAddress": {
          "name": "Samantha Booth",
          "address": "samanthab@contoso.com"
        }
      },
      "id": "AQMkADNkNAAAVRMKAAAAA=="
    }
  ]
}
```

The second request specifies the `@odata.nextLink` URL returned from the previous response. Notice that it no longer has to specify the same `$select` parameter as in the initial request, as the `skipToken` in the `@odata.nextLink` URL encodes and includes it.

```
GET https://graph.microsoft.com/v1.0/me/mailfolders/AQMkADNkNAAAgEMAAAA/messages/delta?$skiptoken=GwcBoTmPuoTQWfcsAbkYM HTTP/1.1
Prefer: odata.maxpagesize=2
```

The second response returns the next 2 messages in the folder and another `@odata.nextLink`, indicating there are more messages to get from the folder.

```
{
  "@odata.context": "https://graph.microsoft.com/v1.0/$metadata#Collection(message)",
  "@odata.nextLink": "https://graph.microsoft.com/v1.0/me/mailfolders('AQMkADNkNAAAgEMAAAA')/messages/delta?$skiptoken=GwcBoTmPKILK4jLH7mAd1lLU",
  "value": [
    {
      "@odata.type": "#microsoft.graph.message",
      "@odata.etag": "W/\"CQAAABYAAAARn2vdzPFjSbaPPxzjlqfdAAAEfYB+\"",
      "subject": "Microsoft Virtual Academy at Contoso",
      "isRead": true,
      "sender": {
        "emailAddress": {
          "name": "Elliot Hyde",
          "address": "elliot-hyde@tailspintoys.com"
        }
      },
      "id": "AQMkADNkNAAAgWkAAAA"
    },
    {
      "@odata.type": "#microsoft.graph.message",
      "@odata.etag": "W/\"CQAAABYAAAARn2vdzPFjSbaPPxzjlzOTAAAEfYB+\"",
      "subject": "New or modified user account information",
      "isRead": true,
      "sender": {
        "emailAddress": {
          "name": "Randi Welch",
          "address": "randiw@contoso.com"
        }
      },
      "id": "AQMkADNkNAAAgWJAAAA"
    }
  ]
}
```

The third request continues to use the latest `@odata.nextLink` URL returned from the last sync request.

```
GET https://graph.microsoft.com/v1.0/me/mailFolders/AQMkADNkNAAAgEMAAAA/messages/delta?$skiptoken=GwcBoTmPKILK4jLH7mAd1lLU HTTP/1.1
Prefer: odata.maxpagesize=2
```

The third response returns the only remaining message in the folder, and a `@odata.deltaLink` URL that indicates synchronization is complete for the time being for this folder. Save and use the `@odata.deltaLink` URL to [synchronize the same folder in the next round](https://learn.microsoft.com/en-us/graph/delta-query-messages?view=graph-rest-1.0#synchronize-messages-in-the-same-folder-in-the-next-round).

```
{
  "@odata.context": "https://graph.microsoft.com/v1.0/$metadata#Collection(message)",
  "@odata.deltaLink": "https://graph.microsoft.com/v1.0/me/mailfolders('AQMkADNkNAAAgEMAAAA')/messages/delta?$deltatoken=GwcBoTmPuoGNlgXgF1nyUNMXY",
  "value": [
    {
      "@odata.type": "#microsoft.graph.message",
      "@odata.etag": "W/\"CQAAABYAAAARn2vdzFPjSbaPPxzjlzOTAAAEfYB+\"",
      "subject": "Fabric CDN now available",
      "isRead": true,
      "sender": {
        "emailAddress": {
          "name": "Jodie Sharp",
          "address": "Jodie.Sharp@contoso.com"
        }
      },
      "id": "AAMkADk0MGFkODE3LWEAAA="
    }
  ]
}
```

Using the `@odata.deltaLink` from the [last request](https://learn.microsoft.com/en-us/graph/delta-query-messages?view=graph-rest-1.0#sample-third-request) in the last round, you are able to get only those messages that have changed (by being added, deleted, or updated) in that folder since then. Your first request in the next round will look like the following, assuming you prefer to keep the same maximum page size in the response:

```
GET https://graph.microsoft.com/v1.0/me/mailfolders/AQMkADNkNAAAgEMAAAA/messages/delta?$deltatoken=GwcBoTmPuoGNlgXgF1nyUNMXY HTTP/1.1
Prefer: odata.maxpagesize=2
```

The response contains a `@odata.deltaLink`. This indicates that all changes in the remote mail folder are now synchronized. One message was deleted and the other message was changed.

```
{
  "@odata.context": "https://graph.microsoft.com/v1.0/$metadata#Collection(message)",
  "@odata.deltaLink": "https://graph.microsoft.com/v1.0/me/mailfolders('AQMkADNkNAAAgEMAAAA')/messages/delta?$deltatoken=GwcBoTmPuoGNlgXgF1nyUNMXY",
  "value": [
    {
      "@odata.type": "#microsoft.graph.message",
      "id": "AAMkADk0MGFkODE3LWE4MmYtNDRhOS0Dh_6qB-pB2Sa2pUum19a6YAAKnLuxoAAA=",
      "@removed": {
        "reason": "deleted"
      }
    },
    {
      "@odata.type": "#microsoft.graph.message",
      "@odata.etag": "W/\"CQAAABYAAAARn2vdzPFjSbaPPxzjlzOTAAASsKZz\"",
      "subject": "Holiday hours update",
      "isRead": "true",
      "sender": {
        "emailAddress": {
          "name": "Dana Swope",
          "address": "danas@contoso.com"
        }
      },
      "id": "AAMkADNkNAAASq35xAAA="
    }
  ]
}
```

The following example shows getting only messages that are created in a specific folder since the initial sync. The example involves 2 rounds of synchronization of that folder that initially contains 4 messages.

The first round involves a series of 2 requests to synchronize all 4 messages in the folder:

*   [Sample initial request with specified change type](https://learn.microsoft.com/en-us/graph/delta-query-messages?view=graph-rest-1.0#sample-initial-request-with-specified-change-type) and [response](https://learn.microsoft.com/en-us/graph/delta-query-messages?view=graph-rest-1.0#sample-initial-response-with-specified-change-type)
*   [Sample second request with specified change type](https://learn.microsoft.com/en-us/graph/delta-query-messages?view=graph-rest-1.0#sample-second-request-with-specified-change-type) and [response](https://learn.microsoft.com/en-us/graph/delta-query-messages?view=graph-rest-1.0#sample-second-response-with-specified-change-type)

After the first round, two more messages are created, one message is deleted, and another is marked as read.

The second round of synchronization returns only the changes in the folder of the `created` change type (the two new messages created), without returning the other messages that have remained the same, deleted, or updated since the last sync.

In this example, the specified folder is being synchronized for the first time, so the initial sync request doesn't include any state token. This round returns all the messages in that folder.

The first request specifies the following:

*   A `changeType` parameter to return only the _created_ messages in the subsequent delta response.
*   A `$select` parameter to return the `subject`, `sender`, and `isRead` properties for each message in the response.
*   The [optional request header](https://learn.microsoft.com/en-us/graph/delta-query-messages?view=graph-rest-1.0#optional-request-header), _odata.maxpagesize_, returning 2 messages at a time.

```
GET https://graph.microsoft.com/v1.0/me/mailFolders/AAMkAGUwNc4LTMzAAA=/messages/delta?changeType=created&$select=subject,sender,isRead HTTP/1.1
Prefer: odata.maxpagesize=2
```

The response includes two messages and an `@odata.nextLink` response header. The `@odata.nextLink` URL indicates there are more messages in the folder to get.

```
{
    "@odata.context": "https://graph.microsoft.com/v1.0/$metadata#Collection(message)",
    "@odata.nextLink": "https://graph.microsoft.com/v1.0/me/mailFolders/AAMkAGUwNc4LTMzAAA=/messages/delta?$skiptoken=P4lmXpjPRrjB6haAQzSkpK89jYTVD2kVtOeXNRnfYzPbCs",
    "value": [
        {
            "@odata.type": "#microsoft.graph.message",
            "@odata.etag": "W/\"CQAAABYAAACQ2fKdhq8oSKEDSVrdi3lRAAId0MBP\"",
            "subject": "Inline Attachments Again",
            "isRead": true,
            "id": "AAMkAGUwNjQ4ZjIxLTQ3Y2YtNDViMi1iZjc4LT2fKdhq8oSKEDSVrdi3lRAAIei5gdAAA=",
            "sender": {
                "emailAddress": {
                    "name": "Megan Brown",
                    "address": "Megan.Brown@contoso.com"
                }
            }
        },
        {
            "@odata.type": "#microsoft.graph.message",
            "@odata.etag": "W/\"CQAAABYAAACQ2fKdhq8oSKEDSVrdi3lRAAId0MBR\"",
            "subject": "RE: Test Outlook TimeZone",
            "isRead": true,
            "id": "AAMkAGUwNjQ4ZjIxLTQ3Y2YtNDViMi1iZjc4LTMKdhq8oSKEDSVrdi3lRAAIei5geAAA=",
            "sender": {
                "emailAddress": {
                    "name": "Megan Brown",
                    "address": "Megan.Brown@contoso.com"
                }
            }
        }
    ]
}
```

The second request specifies the `@odata.nextLink` URL returned from the previous response. Notice that it no longer has to specify the same `$select` or the `changeType` parameter as in the initial request, as the `skipToken` in the `@odata.nextLink` URL encodes and includes it.

```
GET https://graph.microsoft.com/v1.0/me/mailFolders/AAMkAGUwNc4LTMzAAA=/messages/delta?$skiptoken=P4lmXpjPRrjB6haAQzSkpK89jYTVD2kVtOeXNRnfYzPbCs HTTP/1.1
Prefer: odata.maxpagesize=2
```

The second response returns the next 2 messages in the folder and `@odata.deltaLink` URL that indicates synchronization is complete for the time being for this folder. Save and use the `@odata.deltaLink` URL to [synchronize the same folder in the next round](https://learn.microsoft.com/en-us/graph/delta-query-messages?view=graph-rest-1.0#synchronize-messages-in-the-same-folder-in-the-next-round-based-on-specified-change-type).

```
{
    "@odata.context": "https://graph.microsoft.com/v1.0/$metadata#Collection(message)",
    "@odata.deltaLink": "https://graph.microsoft.com/v1.0/me/mailFolders/AAMkAGUwNc4LTMzAAA=/messages/delta?$deltatoken=P4lmXpjPRrjB6haAQ_37roqIbjXe66KoV7SMlLH--Jgi8",
    "value": [
        {
            "@odata.type": "#microsoft.graph.message",
            "@odata.etag": "W/\"CQAAABYAAACQ2fKdhq8oSKEDSVrdi3lRAAId0MBu\"",
            "subject": "Your preview of the new Briefing email",
            "isRead": true,
            "id": "AAMkAGUwNjQ4ZjIxLTQ3Y2YtNDViMi1iZjc4LTMzNjMwNWM0ZGE2YQBGAAAAAADbrwBIJ",
            "sender": {
                "emailAddress": {
                    "name": "Cortana",
                    "address": "cortana@contoso.com"
                }
            }
        },
        {
            "@odata.type": "#microsoft.graph.message",
            "@odata.etag": "W/\"CQAAABYAAACQ2fKdhq8oSKEDSVrdi3lRAAId0MBw\"",
            "subject": "Char Coding HTML",
            "isRead": true,
            "id": "AAMkAGUwNjQ4ZjIxLTQ3Y2YtNDViMi1iZjc4LTMzNjMwNWM0ZGE2YQBGAAAAAADbrwBA=",
            "sender": {
                "emailAddress": {
                    "name": "John Doe",
                    "address": "John.Doe@contoso.com"
                }
            }
        }
    ]
}
```

Using the `@odata.deltaLink` from the [last response](https://learn.microsoft.com/en-us/graph/delta-query-messages?view=graph-rest-1.0#sample-second-response-with-specified-change-type) in the last round, you are able to get only those messages that have been added in that folder since then. Your first request in the next round will look like the following, assuming you prefer to keep the same maximum page size in the response:

```
GET https://graph.microsoft.com/v1.0/me/mailFolders/AAMkAGUwNc4LTMzAAA=/messages/delta?$deltatoken=P4lmXpjPRrjB6haAQ_37roqIbjXe66KoV7SMlLH--Jgi8 HTTP/1.1
Prefer: odata.maxpagesize=2
```

The response contains a `@odata.deltaLink`. This indicates that all changes in the remote mail folder are now synchronized. Two messages were added since the last sync. The messages updated & deleted since the last sync aren't returned in this delta response.

```
{
    "@odata.context": "https://graph.microsoft.com/v1.0/$metadata#Collection(message)",
    "@odata.deltaLink": "https://graph.microsoft.com/v1.0/me/mailFolders/AAMkAGUwNc4LTMzAAA=/messages/delta?$skiptoken=EPuhZPRDHo-r3EBfscYE444fuGSBRV1eXex3JZkLzT9fRM",
    "value": [
        {
            "@odata.type": "#microsoft.graph.message",
            "@odata.etag": "W/\"CQAAABYAAACQ2fKdhq8oSKEDSVrdi3lRAAId0MCP\"",
            "subject": "Nested Attachment",
            "isRead": true,
            "id": "AAMkAGUwNjQ4ZjIxLTQ3Y2YtNDViMi1iZjc4LTMzNjMwNWM0ZGE2YQBGAAAAAADbrwBIJ",
            "sender": {
                "emailAddress": {
                    "name": "Patti Fernandez",
                    "address": "PattiF@contoso.com"
                }
            }
        },
        {
            "@odata.type": "#microsoft.graph.message",
            "@odata.etag": "W/\"CQAAABYAAACQ2fKdhq8oSKEDSVrdi3lRAAId0MCN\"",
            "subject": "Attachment Testing",
            "isRead": true,
            "id": "AAMkAGUwNjQ4ZjIxLTQ3Y2YtNDViMi1iZjc4LTMzNjMwNWM0ZGE2YQBGAAAAAADbrwZA=",
            "sender": {
                "emailAddress": {
                    "name": "Patti Fernandez",
                    "address": "PattiF@contoso.com"
                }
            }
        }
    ]
}
```

*   [Microsoft Graph delta query](https://learn.microsoft.com/en-us/graph/delta-query-overview)
*   [Get incremental changes to events in a calendar view](https://learn.microsoft.com/en-us/graph/delta-query-events)
*   [Get incremental changes to groups](https://learn.microsoft.com/en-us/graph/delta-query-groups)
*   [Get incremental changes to users](https://learn.microsoft.com/en-us/graph/delta-query-users)




# SOURCE: https://learn.microsoft.com/en-us/graph/api/subscription-post-subscriptions?view=graph-rest-1.0
---
Title: Create subscription - Microsoft Graph v1.0

URL Source: https://learn.microsoft.com/en-us/graph/api/subscription-post-subscriptions?view=graph-rest-1.0

Published Time: Fri, 08 Aug 2025 20:04:40 GMT

Markdown Content:
Namespace: microsoft.graph

Subscribes a listener application to receive change notifications when the requested type of changes occur to the specified resource in Microsoft Graph.

To identify the resources for which you can create subscriptions and the limitations on subscriptions, see [Set up notifications for changes in resource data: Supported resources](https://learn.microsoft.com/en-us/graph/change-notifications-overview#supported-resources).

Some resources support rich notifications, that is, notifications that include resource data. For more information about these resources, see [Set up change notifications that include resource data: Supported resources](https://learn.microsoft.com/en-us/graph/change-notifications-with-resource-data#supported-resources).

This API is available in the following [national cloud deployments](https://learn.microsoft.com/en-us/graph/deployments).

| Global service | US Government L4 | US Government L5 (DOD) | China operated by 21Vianet |
| --- | --- | --- | --- |
| ✅ | ✅ | ✅ | ✅ |

To create a subscription, your app must have read permissions for the resource. For example, to get change notifications for messages, your app needs the `Mail.Read` permission.

Depending on the resource and the permission type (delegated or application) requested, the permission specified in the following table is the least privileged required to call this API. To learn more, including [taking caution](https://learn.microsoft.com/en-us/graph/auth/auth-concepts#best-practices-for-requesting-permissions) before choosing the permissions, search for the following permissions in [Permissions](https://learn.microsoft.com/en-us/graph/permissions-reference).

| Supported resource | Delegated (work or school account) | Delegated (personal Microsoft account) | Application |
| --- | --- | --- | --- |
| [aiInteraction](https://learn.microsoft.com/en-us/microsoft-365-copilot/extensibility/api/ai-services/interaction-export/resources/aiinteraction) `copilot/users/{userId}/interactionHistory/getAllEnterpriseInteractions` Copilot AI interactions that a particular user is part of. | AiEnterpriseInteraction.Read | Not supported. | AiEnterpriseInteraction.Read.All, AiEnterpriseInteraction.Read.User |
| [aiInteraction](https://learn.microsoft.com/en-us/microsoft-365-copilot/extensibility/api/ai-services/interaction-export/resources/aiinteraction) `copilot/interactionHistory/getAllEnterpriseInteractions` Copilot AI interactions in an organization. | Not supported. | Not supported. | AiEnterpriseInteraction.Read.All |
| [callRecord](https://learn.microsoft.com/en-us/graph/api/resources/callrecords-callrecord?view=graph-rest-1.0) (/communications/callRecords) | Not supported | Not supported | CallRecords.Read.All |
| [callRecording](https://learn.microsoft.com/en-us/graph/api/resources/callrecording?view=graph-rest-1.0) `communications/onlineMeetings/getAllRecordings` All recordings in an organization. | Not supported. | Not supported. | OnlineMeetingRecording.Read.All |
| [callRecording](https://learn.microsoft.com/en-us/graph/api/resources/callrecording?view=graph-rest-1.0) `communications/onlineMeetings/{onlineMeetingId}/recordings` All recordings for a specific meeting. | OnlineMeetingRecording.Read.All | Not supported. | OnlineMeetingRecording.Read.All |
| [callRecording](https://learn.microsoft.com/en-us/graph/api/resources/callrecording?view=graph-rest-1.0) `users/{userId}/onlineMeetings/getAllRecordings` A call recording that becomes available in a meeting organized by a specific user. | OnlineMeetingRecording.Read.All | Not supported. | OnlineMeetingRecording.Read.All |
| [callTranscript](https://learn.microsoft.com/en-us/graph/api/resources/calltranscript?view=graph-rest-1.0) `communications/onlineMeetings/getAllTranscripts` All transcripts in an organization. | Not supported. | Not supported. | OnlineMeetingTranscript.Read.All |
| [callTranscript](https://learn.microsoft.com/en-us/graph/api/resources/calltranscript?view=graph-rest-1.0) `communications/onlineMeetings/{onlineMeetingId}/transcripts` All transcripts for a specific meeting. | OnlineMeetingTranscript.Read.All | Not supported. | OnlineMeetingTranscript.Read.All |
| [callTranscript](https://learn.microsoft.com/en-us/graph/api/resources/calltranscript?view=graph-rest-1.0) `users/{userId}/onlineMeetings/getAllTranscripts` A call transcript that becomes available in a meeting organized by a specific user. | OnlineMeetingTranscript.Read.All | Not supported. | OnlineMeetingTranscript.Read.All |
| [channel](https://learn.microsoft.com/en-us/graph/api/resources/channel?view=graph-rest-1.0) (/teams/getAllChannels – all channels in an organization) | Not supported | Not supported | Channel.ReadBasic.All, ChannelSettings.Read.All |
| [channel](https://learn.microsoft.com/en-us/graph/api/resources/channel?view=graph-rest-1.0) (/teams/{id}/channels) | Channel.ReadBasic.All, ChannelSettings.Read.All | Not supported | Channel.ReadBasic.All, ChannelSettings.Read.All |
| [chat](https://learn.microsoft.com/en-us/graph/api/resources/chat?view=graph-rest-1.0) (/chats – all chats in an organization) | Not supported | Not supported | Chat.ReadBasic.All, Chat.Read.All, Chat.ReadWrite.All |
| [chat](https://learn.microsoft.com/en-us/graph/api/resources/chat?view=graph-rest-1.0) (/chats/{id}) | Chat.ReadBasic, Chat.Read, Chat.ReadWrite | Not supported | ChatSettings.Read.Chat*, ChatSettings.ReadWrite.Chat*, Chat.Manage.Chat*, Chat.ReadBasic.All, Chat.Read.All, Chat.ReadWrite.All |
| [chat](https://learn.microsoft.com/en-us/graph/api/resources/chat?view=graph-rest-1.0) /appCatalogs/teamsApps/{id}/installedToChats All chats in an organization where a particular Teams app is installed. | Not supported | Not supported | Chat.ReadBasic.WhereInstalled, Chat.Read.WhereInstalled, Chat.ReadWrite.WhereInstalled |
| [chat](https://learn.microsoft.com/en-us/graph/api/resources/chat?view=graph-rest-1.0) `/users/{id}/chats` All chats that a particular user is part of. | Chat.ReadBasic, Chat.Read, Chat.ReadWrite | Not supported. | Chat.ReadBasic.All, Chat.Read.All, Chat.ReadWrite.All |
| [chatMessage](https://learn.microsoft.com/en-us/graph/api/resources/chatmessage?view=graph-rest-1.0) (/teams/{id}/channels/{id}/messages) | ChannelMessage.Read.All | Not supported | ChannelMessage.Read.Group*, ChannelMessage.Read.All |
| [chatMessage](https://learn.microsoft.com/en-us/graph/api/resources/chatmessage?view=graph-rest-1.0) (/teams/getAllMessages -- all channel messages in organization) | Not supported | Not supported | ChannelMessage.Read.All |
| [chatMessage](https://learn.microsoft.com/en-us/graph/api/resources/chatmessage?view=graph-rest-1.0) (/chats/{id}/messages) | Chat.Read, Chat.ReadWrite | Not supported | Chat.Read.All |
| [chatMessage](https://learn.microsoft.com/en-us/graph/api/resources/chatmessage?view=graph-rest-1.0) (/chats/getAllMessages -- all chat messages in organization) | Not supported | Not supported | Chat.Read.All |
| [chatMessage](https://learn.microsoft.com/en-us/graph/api/resources/chatmessage?view=graph-rest-1.0) (/users/{id}/chats/getAllMessages -- chat messages for all chats a particular user is part of) | Chat.Read, Chat.ReadWrite | Not supported | Chat.Read.All, Chat.ReadWrite.All |
| [chatMessage](https://learn.microsoft.com/en-us/graph/api/resources/chatmessage?view=graph-rest-1.0) /appCatalogs/teamsApps/{id}/installedToChats/getAllMessages Chat messages for all chats in an organization where a particular Teams app is installed. | Not supported | Not supported | Chat.Read.WhereInstalled, Chat.ReadWrite.WhereInstalled |
| [contact](https://learn.microsoft.com/en-us/graph/api/resources/contact?view=graph-rest-1.0) | Contacts.Read | Contacts.Read | Contacts.Read |
| [conversationMember](https://learn.microsoft.com/en-us/graph/api/resources/conversationmember?view=graph-rest-1.0) (/chats/getAllMembers) | Not supported | Not supported | ChatMember.Read.All, ChatMember.ReadWrite.All, Chat.ReadBasic.All, Chat.Read.All, Chat.ReadWrite.All |
| [conversationMember](https://learn.microsoft.com/en-us/graph/api/resources/conversationmember?view=graph-rest-1.0) (/chats/{id}/members) | ChatMember.Read, ChatMember.ReadWrite, Chat.ReadBasic, Chat.Read, Chat.ReadWrite | Not supported | ChatMember.Read.Chat*, Chat.Manage.Chat*, ChatMember.Read.All, ChatMember.ReadWrite.All, Chat.ReadBasic.All, Chat.Read.All, Chat.ReadWrite.All |
| [conversationMember](https://learn.microsoft.com/en-us/graph/api/resources/conversationmember?view=graph-rest-1.0) /appCatalogs/teamsApps/{id}/installedToChats/getAllMembers Chat members for all chats in an organization where a particular Teams app is installed. | Not supported. | Not supported. | ChatMember.Read.WhereInstalled, ChatMember.ReadWrite.WhereInstalled, Chat.ReadBasic.WhereInstalled, Chat.Read.WhereInstalled, Chat.ReadWrite.WhereInstalled |
| [conversationMember](https://learn.microsoft.com/en-us/graph/api/resources/conversationmember?view=graph-rest-1.0) (/teams/{id}/members) | TeamMember.Read.All | Not supported | TeamMember.Read.All |
| [conversationMember](https://learn.microsoft.com/en-us/graph/api/resources/conversationmember?view=graph-rest-1.0) (/teams/{id}/channels/getAllMembers) | Not supported | Not supported | ChannelMember.Read.All |
| [driveItem](https://learn.microsoft.com/en-us/graph/api/resources/driveitem?view=graph-rest-1.0) (user's personal OneDrive) | Not supported | Files.Read | Not supported |
| [driveItem](https://learn.microsoft.com/en-us/graph/api/resources/driveitem?view=graph-rest-1.0) (OneDrive for Business) | Files.Read.All | Not supported | Files.Read.All |
| [event](https://learn.microsoft.com/en-us/graph/api/resources/event?view=graph-rest-1.0) | Calendars.Read | Calendars.Read | Calendars.Read |
| [group](https://learn.microsoft.com/en-us/graph/api/resources/group?view=graph-rest-1.0) | Group.Read.All | Not supported | Group.Read.All |
| [group conversation](https://learn.microsoft.com/en-us/graph/api/resources/conversation?view=graph-rest-1.0) | Group.Read.All | Not supported | Not supported |
| [list](https://learn.microsoft.com/en-us/graph/api/resources/list?view=graph-rest-1.0) | Sites.Read.All | Not supported | Sites.Read.All |
| [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0) | Mail.ReadBasic, Mail.Read | Mail.ReadBasic, Mail.Read | Mail.Read |
| [offerShiftRequest](https://learn.microsoft.com/en-us/graph/api/resources/offershiftrequest?view=graph-rest-1.0) (/teams/{id}/schedule/offerShiftRequests) Changes to any offer shift request in a team. | Schedule.Read.All, Schedule.ReadWrite.All | Not supported. | Schedule.Read.All, Schedule.ReadWrite.All |
| [openShiftChangeRequest](https://learn.microsoft.com/en-us/graph/api/resources/openshiftchangerequest?view=graph-rest-1.0) (/teams/{id}/schedule/openShiftChangeRequests) Changes to any open shift request in a team. | Schedule.Read.All, Schedule.ReadWrite.All | Not supported. | Schedule.Read.All, Schedule.ReadWrite.All |
| [presence](https://learn.microsoft.com/en-us/graph/api/resources/presence?view=graph-rest-1.0) | Presence.Read.All | Not supported | Not supported |
| [printer](https://learn.microsoft.com/en-us/graph/api/resources/printer?view=graph-rest-1.0) | Not supported | Not supported | Printer.Read.All, Printer.ReadWrite.All |
| [printTaskDefinition](https://learn.microsoft.com/en-us/graph/api/resources/printtaskdefinition?view=graph-rest-1.0) | Not supported | Not supported | PrintTaskDefinition.ReadWrite.All |
| [security alert](https://learn.microsoft.com/en-us/graph/api/resources/alert?view=graph-rest-1.0) | SecurityEvents.ReadWrite.All | Not supported | SecurityEvents.ReadWrite.All |
| [shift](https://learn.microsoft.com/en-us/graph/api/resources/shift?view=graph-rest-1.0) (/teams/{id}/schedule/shifts) Changes to any shift in a team. | Schedule.Read.All, Schedule.ReadWrite.All | Not supported. | Schedule.Read.All, Schedule.ReadWrite.All |
| [swapShiftsChangeRequest](https://learn.microsoft.com/en-us/graph/api/resources/swapshiftschangerequest?view=graph-rest-1.0) (/teams/{id}/schedule/swapShiftsChangeRequests) Changes to any swap shift request in a team. | Schedule.Read.All, Schedule.ReadWrite.All | Not supported. | Schedule.Read.All, Schedule.ReadWrite.All |
| [team](https://learn.microsoft.com/en-us/graph/api/resources/team?view=graph-rest-1.0) (/teams – all teams in an organization) | Not supported | Not supported | Team.ReadBasic.All, TeamSettings.Read.All |
| [team](https://learn.microsoft.com/en-us/graph/api/resources/team?view=graph-rest-1.0) (/teams/{id}) | Team.ReadBasic.All, TeamSettings.Read.All | Not supported | Team.ReadBasic.All, TeamSettings.Read.All |
| [timeOffRequest](https://learn.microsoft.com/en-us/graph/api/resources/timeoffrequest?view=graph-rest-1.0) (/teams/{id}/schedule/timeOffRequests) Changes to any time off request in a team. | Schedule.Read.All, Schedule.ReadWrite.All | Not supported. | Schedule.Read.All, Schedule.ReadWrite.All |
| [todoTask](https://learn.microsoft.com/en-us/graph/api/resources/todotask?view=graph-rest-1.0) | Tasks.ReadWrite | Tasks.ReadWrite | Not supported |
| [user](https://learn.microsoft.com/en-us/graph/api/resources/user?view=graph-rest-1.0) | User.Read.All | User.Read.All | User.Read.All |
| [virtualEventWebinar](https://learn.microsoft.com/en-us/graph/api/resources/virtualeventwebinar?view=graph-rest-1.0) | VirtualEvent.Read | Not supported. | VirtualEvent.Read.All |
| [virtualEventTownhall](https://learn.microsoft.com/en-us/graph/api/resources/virtualeventtownhall?view=graph-rest-1.0) | VirtualEvent.Read | Not supported. | VirtualEvent.Read.All |

We recommend that you use the permissions as documented in the previous table. Due to security restrictions, Microsoft Graph subscriptions don't support write access permissions when only read access permissions are needed.

> **Note**: Permissions marked with * use [resource-specific consent](https://learn.microsoft.com/en-us/microsoftteams/platform/graph-api/rsc/resource-specific-consent).

**chatMessage** subscriptions can be specified to include resource data (**includeResourceData** set to `true`). In that case, encryption is required and the subscription creation fails if an **encryptionCertificate** isn't specified for such subscriptions.

Use the `Prefer: include-unknown-enum-members` request header to get the following values in **chatMessage****messageType**[evolvable enum](https://learn.microsoft.com/en-us/graph/best-practices-concept#handling-future-members-in-evolvable-enumerations): `systemEventMessage` for `/teams/{id}/channels/{id}/messages` and `/chats/{id}/messages` resource.

Note

`/teams/getAllMessages`, `/chats/getAllMessages`, `/me/chats/getAllMessages`, `/users/{id}/chats/getAllMessages`, and `/appCatalogs/teamsApps/{id}/installedToChats/getAllMessages` are metered APIs; [payment models and licensing requirements](https://learn.microsoft.com/en-us/graph/teams-licenses) may apply. `/teams/getAllMessages` and `/chats/getAllMessages` support both `model=A` and `model=B` payment models, `/me/chats/getAllMessages`, `/users/{id}/chats/getAllMessages`, and `/appCatalogs/teamsApps/{id}/installedToChats/getAllMessages` support only `model=B`. If you don't specify a payment model in your query, the default [evaluation mode](https://learn.microsoft.com/en-us/graph/teams-licenses#evaluation-mode-default-requirements) is used.

Note

To add or change a payment model for a subscribed resource of a change notification, you must create a new change notification subscription with the new payment model; updating an existing change notification doesn't work.

**conversationMember** subscriptions can be specified to include resource data (**includeResourceData** set to `true`). In that case, encryption is required and the subscription creation fails if an **encryptionCertificate** isn't specified for such subscriptions.

Note

`/teams/getAllMembers`, `/chats/getAllMembers`, and `/appCatalogs/teamsApps/{id}/installedToChats/getAllMembers` are metered APIs; [payment models and licensing requirements](https://learn.microsoft.com/en-us/graph/teams-licenses) may apply. `/teams/getAllMembers` and `/chats/getAllMembers` support both `model=A` and `model=B` payment models. `/appCatalogs/teamsApps/{id}/installedToChats/getAllMembers` supports only `model=B`. If you don't specify a payment model in your query, the default [evaluation mode](https://learn.microsoft.com/en-us/graph/teams-licenses#evaluation-mode-default-requirements) is used.

Note

To add or change a payment model for a subscribed resource of a change notification, you must create a new change notification subscription with the new payment model; updating an existing change notification doesn't work.

**team**, **channel**, and **chat** subscriptions can be specified to include resource data (**includeResourceData** set to `true`). In that case, encryption is required and the subscription creation fails if an **encryptionCertificate** isn't specified for such subscriptions.

You can use the **notifyOnUserSpecificProperties** query string parameter when you subscribe to changes in a particular chat or at user level. When you set the query string parameter **notifyOnUserSpecificProperties** to `true` during subscription creation, two types of payloads are sent to the subscriber. One type contains user-specific properties, and the other is sent without them. For more information, see [Get change notifications for chats using Microsoft Graph](https://learn.microsoft.com/en-us/graph/teams-changenotifications-chat).

Note

To add or change a payment model for a subscribed resource of a change notification, you must create a new change notification subscription with the new payment model; updating an existing change notification doesn't work.

Specify the `model` query parameter in the **resource** property in the request body.

```
POST https://graph.microsoft.com/v1.0/subscriptions
Content-type: application/json

{
   "changeType": "created",
   "notificationUrl": "https://webhook.azurewebsites.net/api/send/myNotifyClient",
   "resource": "chats/getAllMessages?model=A",
   "expirationDateTime":"2016-11-20T18:23:45.9356913Z",
   "clientState": "secretClientValue",
   "latestSupportedTlsVersion": "v1_2"
}
```

Subscriptions on Copilot AI interactions require a valid Copilot license that includes the following Copilot service plan:

*   **Microsoft 365 Copilot Chat**: 3f30311c-6b1e-48a4-ab79-725b469da960

For subscriptions that target Copilot AI interactions that a particular user is part of, the user in the resource path must have the previous service plans assigned to them in a valid state.

For subscriptions that target Copilot AI interactions for the entire tenant, the tenant must have valid licenses provisioned that include all previous Copilot service plans.

Additional limitations apply for subscriptions on OneDrive items. The limitations apply to creating as well as managing (getting, updating, and deleting) subscriptions.

On a personal OneDrive, you can subscribe to the root folder or any subfolder in that drive. On OneDrive for Business, you can subscribe to only the root folder. Change notifications are sent for the requested types of changes on the subscribed folder, or any file, folder, or other **driveItem** instances in its hierarchy. You can't subscribe to **drive** or **driveItem** instances that aren't folders, such as individual files.

OneDrive for Business and SharePoint support sending your application notifications of security events that occur on a **driveItem**. To subscribe to these events, add the `prefer:includesecuritywebhooks` header to your request to create a subscription. After the subscription is created, you will receive notifications when the permissions on an item change. This header is applicable to SharePoint and OneDrive for Business but not consumer OneDrive accounts.

You can subscribe to changes in Outlook **contact**, **event**, or **message** resources.

Creating and managing (getting, updating, and deleting) a subscription requires a read scope to the resource. For example, to get change notifications on messages, your app needs the Mail.Read permission. Outlook change notifications support delegated and application permission scopes. Note the following limitations:

*   Delegated permission supports subscribing to items in folders in only the signed-in user's mailbox. For example, you can't use the delegated permission Calendars.Read to subscribe to events in another user’s mailbox.

*   To subscribe to change notifications of Outlook contacts, events, or messages in _shared or delegated_ folders:

    *   Use the corresponding application permission to subscribe to changes of items in a folder or mailbox of _any_ user in the tenant.
    *   Don't use the Outlook sharing permissions (Contacts.Read.Shared, Calendars.Read.Shared, Mail.Read.Shared, and their read/write counterparts), as they do **not** support subscribing to change notifications on items in shared or delegated folders.

Subscriptions on **presence** require any resource data included in a change notification to be encrypted. Always specify the **encryptionCertificate** parameter when [creating a subscription](https://learn.microsoft.com/en-us/graph/change-notifications-with-resource-data#creating-a-subscription) to avoid failure. See more information about [setting up change notifications to include resource data](https://learn.microsoft.com/en-us/graph/change-notifications-with-resource-data).

Subscriptions on virtual events support only basic notifications and are limited to a few entities of a virtual event. For more information about the supported subscription types, see [Get change notifications for Microsoft Teams virtual event updates](https://learn.microsoft.com/en-us/graph/changenotifications-for-virtualevent).

```
POST /subscriptions
```

| Name | Type | Description |
| --- | --- | --- |
| Authorization | string | Bearer {token}. Required. Learn more about [authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/auth-concepts). |

In the request body, supply a JSON representation of [subscription](https://learn.microsoft.com/en-us/graph/api/resources/subscription?view=graph-rest-1.0) object.

If successful, this method returns `201 Created` response code and a [subscription](https://learn.microsoft.com/en-us/graph/api/resources/subscription?view=graph-rest-1.0) object in the response body. For details about how errors are returned, see [Error responses](https://learn.microsoft.com/en-us/graph/errors).

The following example shows a request to send a change notification when the user receives a new mail.

*   [HTTP](https://learn.microsoft.com/en-us/graph/api/subscription-post-subscriptions?view=graph-rest-1.0#tabpanel_1_http)
*   [C#](https://learn.microsoft.com/en-us/graph/api/subscription-post-subscriptions?view=graph-rest-1.0#tabpanel_1_csharp)
*   [Go](https://learn.microsoft.com/en-us/graph/api/subscription-post-subscriptions?view=graph-rest-1.0#tabpanel_1_go)
*   [Java](https://learn.microsoft.com/en-us/graph/api/subscription-post-subscriptions?view=graph-rest-1.0#tabpanel_1_java)
*   [JavaScript](https://learn.microsoft.com/en-us/graph/api/subscription-post-subscriptions?view=graph-rest-1.0#tabpanel_1_javascript)
*   [PHP](https://learn.microsoft.com/en-us/graph/api/subscription-post-subscriptions?view=graph-rest-1.0#tabpanel_1_php)
*   [PowerShell](https://learn.microsoft.com/en-us/graph/api/subscription-post-subscriptions?view=graph-rest-1.0#tabpanel_1_powershell)
*   [Python](https://learn.microsoft.com/en-us/graph/api/subscription-post-subscriptions?view=graph-rest-1.0#tabpanel_1_python)

```
POST https://graph.microsoft.com/v1.0/subscriptions
Content-type: application/json

{
   "changeType": "created",
   "notificationUrl": "https://webhook.azurewebsites.net/api/send/myNotifyClient",
   "resource": "me/mailFolders('Inbox')/messages",
   "expirationDateTime":"2016-11-20T18:23:45.9356913Z",
   "clientState": "secretClientValue",
   "latestSupportedTlsVersion": "v1_2"
}
```

In the request body, supply a JSON representation of the [subscription](https://learn.microsoft.com/en-us/graph/api/resources/subscription?view=graph-rest-1.0) object. The `clientState` and `latestSupportedTlsVersion` fields are optional.

Duplicate subscriptions aren't allowed. When a subscription request contains the same values for **changeType** and **resource** that an existing subscription contains, the request fails with an HTTP error code `409 Conflict`, and the error message `Subscription Id <> already exists for the requested combination`.

The following are valid values for the resource property of the subscription:

| Resource type | Examples |
| --- | --- |
| [Call records](https://learn.microsoft.com/en-us/graph/api/resources/callrecords-callrecord?view=graph-rest-1.0) | `communications/callRecords` |
| [callRecording](https://learn.microsoft.com/en-us/graph/api/resources/callrecording?view=graph-rest-1.0) | `communications/onlineMeetings/getAllRecordings`, `communications/onlineMeetings/{onlineMeetingId}/recordings`, `users/{userId}/onlineMeetings/getAllRecordings` |
| [callTranscript](https://learn.microsoft.com/en-us/graph/api/resources/calltranscript?view=graph-rest-1.0) | `communications/onlineMeetings/getAllTranscripts`, `communications/onlineMeetings/{onlineMeetingId}/transcripts`, `users/{userId}/onlineMeetings/getAllTranscripts` |
| [Chat message](https://learn.microsoft.com/en-us/graph/api/resources/chatmessage?view=graph-rest-1.0) | `chats/{id}/messages`, `chats/getAllMessages`, `teams/{id}/channels/{id}/messages`, `teams/getAllMessages` |
| [Contacts](https://learn.microsoft.com/en-us/graph/api/resources/contact?view=graph-rest-1.0) | `me/contacts` |
| [Conversations](https://learn.microsoft.com/en-us/graph/api/resources/conversation?view=graph-rest-1.0) | `groups('{id}')/conversations` |
| [Drives](https://learn.microsoft.com/en-us/graph/api/resources/driveitem?view=graph-rest-1.0) | `me/drive/root` |
| [Events](https://learn.microsoft.com/en-us/graph/api/resources/event?view=graph-rest-1.0) | `me/events` |
| [Groups](https://learn.microsoft.com/en-us/graph/api/resources/group?view=graph-rest-1.0) | `groups` |
| [List](https://learn.microsoft.com/en-us/graph/api/resources/list?view=graph-rest-1.0) | `sites/{site-id}/lists/{list-id}` |
| [Mail](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0) | `me/mailfolders('inbox')/messages`, `me/messages` |
| [Presence](https://learn.microsoft.com/en-us/graph/api/resources/presence?view=graph-rest-1.0) | `/communications/presences/{id}` (single user), `/communications/presences?$filter=id in ('{id}','{id}',…)` (multiple users) |
| [printer](https://learn.microsoft.com/en-us/graph/api/resources/printer?view=graph-rest-1.0) | `print/printers/{id}/jobs` |
| [PrintTaskDefinition](https://learn.microsoft.com/en-us/graph/api/resources/printtaskdefinition?view=graph-rest-1.0) | `print/taskDefinitions/{id}/tasks` |
| [Security alert](https://learn.microsoft.com/en-us/graph/api/resources/alert?view=graph-rest-1.0) | `security/alerts?$filter=status eq 'New'` |
| [todoTask](https://learn.microsoft.com/en-us/graph/api/resources/todotask?view=graph-rest-1.0) | `/me/todo/lists/{todoTaskListId}/tasks` |
| [Users](https://learn.microsoft.com/en-us/graph/api/resources/user?view=graph-rest-1.0) | `users` |

> **Note:** Any path starting with `me` can also be used with `users/{id}` instead of `me` to target a specific user instead of the current user.

The following example shows the response.

> **Note:** The response object shown here might be shortened for readability.

```
HTTP/1.1 201 Created
Content-type: application/json

{
  "@odata.context": "https://graph.microsoft.com/v1.0/$metadata#subscriptions/$entity",
  "id": "7f105c7d-2dc5-4530-97cd-4e7ae6534c07",
  "resource": "me/mailFolders('Inbox')/messages",
  "applicationId": "24d3b144-21ae-4080-943f-7067b395b913",
  "changeType": "created",
  "clientState": "secretClientValue",
  "notificationUrl": "https://webhook.azurewebsites.net/api/send/myNotifyClient",
  "expirationDateTime": "2016-11-20T18:23:45.9356913Z",
  "creatorId": "8ee44408-0679-472c-bc2a-692812af3437",
  "latestSupportedTlsVersion": "v1_2",
  "notificationContentType": "application/json"
}
```

The subscription notification endpoint (specified in the `notificationUrl` property) must be capable of responding to a validation request as described in [Set up notifications for changes in user data](https://learn.microsoft.com/en-us/graph/change-notifications-overview#notification-endpoint-validation). If validation fails, the request to create the subscription returns a 400 Bad Request error.




# SOURCE: https://learn.microsoft.com/en-us/graph/outlook-change-notifications-overview?view=graph-rest-1.0
---
Title: Change notifications for Outlook resources in Microsoft Graph - Microsoft Graph

URL Source: https://learn.microsoft.com/en-us/graph/outlook-change-notifications-overview?view=graph-rest-1.0

Published Time: Fri, 28 Nov 2025 23:47:37 GMT

Markdown Content:
The Microsoft Graph API lets you subscribe to changes to a resource—including creation, update, or deletion of the resource—and receive notifications via webhooks. A [subscription](https://learn.microsoft.com/en-us/graph/api/resources/change-notifications-api-overview) specifies the desired types of changes to monitor for a specific resource, and includes a URL for an endpoint to receive notifications of those changes.

Setting up a subscription reduces the overhead of otherwise having to query and compare resources to deduce any changes. You can optionally specify in the subscription request to encrypt and include as part of a notification the resource data that has changed, saving a separate subsequent API call to get the resource payload.

There is a maximum limit of 1000 active subscriptions for Outlook resources per mailbox for all applications. You can subscribe to changes in contacts, events, or messages in the mailbox.

To subscribe to change notifications of Outlook resources, first create a [subscription](https://learn.microsoft.com/en-us/graph/api/resources/subscription).

The following Outlook resources support subscriptions with or without resource data in the [change notification](https://learn.microsoft.com/en-us/graph/api/resources/changenotification) payload.

*   [contact](https://learn.microsoft.com/en-us/graph/api/resources/contact)
*   [event](https://learn.microsoft.com/en-us/graph/api/resources/event)
*   [message](https://learn.microsoft.com/en-us/graph/api/resources/message)

To create a subscription, specify the Outlook resource and the type of changes (creation, update, or deletion) for which you want to receive notifications. See an [example](https://learn.microsoft.com/en-us/graph/outlook-change-notifications-overview?view=graph-rest-1.0#example-1-create-a-subscription-to-get-change-notifications-without-resource-data-when-the-user-receives-a-new-message).

Creating and managing (getting, updating, and deleting) a subscription requires a read scope to the resource. For example, to get change notifications on messages, your app needs the Mail.Read permission. Outlook change notifications support delegated and application permission scopes. Note the following limitations:

*   Delegated permission supports subscribing to items in folders in only the signed-in user's mailbox. For example, you can't use the delegated permission Calendars.Read to subscribe to events in another user’s mailbox.

*   To subscribe to change notifications of Outlook contacts, events, or messages in _shared or delegated_ folders:

    *   Use the corresponding application permission to subscribe to changes of items in a folder or mailbox of _any_ user in the tenant.
    *   Don't use the Outlook sharing permissions (Contacts.Read.Shared, Calendars.Read.Shared, Mail.Read.Shared, and their read/write counterparts), as they do **not** support subscribing to change notifications on items in shared or delegated folders.

Depending on the resource, use the least privileged permission specified in the following table to call this API.

| Resource | Supported Resource Paths | Delegated (work or school account) | Delegated (personal Microsoft account) | Application |
| --- | --- | --- | --- | --- |
| [contact](https://learn.microsoft.com/en-us/graph/api/resources/contact) | Changes to all personal contacts in a user's mailbox: `/me/contacts` `/users/{id}/contacts` Changes to contacts in a user's contactFolder: `/users/{id}/contactFolders/{id}/contacts` | Contacts.Read | Contacts.Read | Contacts.Read |
| [event](https://learn.microsoft.com/en-us/graph/api/resources/event) | Changes to all events in a user's mailbox: `/me/events` `/users/{id}/events` | Calendars.Read | Calendars.Read | Calendars.Read |
| [message](https://learn.microsoft.com/en-us/graph/api/resources/message) | Changes to all messages in a user's mailbox: `/me/messages` `/users/{id}/messages` Changes to messages in a user's mailFolder: `/users/{id}/mailFolders/{id}/messages` | Mail.ReadBasic, Mail.Read | Mail.ReadBasic, Mail.Read | Mail.ReadBasic, Mail.Read |

To have resource data included in a change notification, you **must** specify the following properties, in addition to those you normally include when creating a subscription:

*   **includeResourceData**: Set this property to `true` to explicitly request resource data.

*   **resource**: This property specifies the resource URL. Make sure to use the `$select` query parameter to explicitly specify the Outlook resource properties to include in the notification payload.

Note

Do not include in the URL `$top`, `$skip`, `$orderby`, `$select=Body,UniqueBody`, and `$expand` other than **singleValueExtendedProperties** or **multiValueExtendedProperties**. 
*   **encryptionCertificate**: This property contains only the public key that Microsoft Graph uses to encrypt resource data. Keep the corresponding private key to [decrypt the content](https://learn.microsoft.com/en-us/graph/change-notifications-with-resource-data#decrypting-resource-data-from-change-notifications).

*   **encryptionCertificateId**: This property is your own identifier for the certificate. Use this ID to match in each change notification which certificate to use for decryption.

See an [example](https://learn.microsoft.com/en-us/graph/outlook-change-notifications-overview?view=graph-rest-1.0#example-2-create-a-subscription-to-get-change-notifications-with-resource-data-when-the-user-receives-a-new-message) for subscribing to change notifications with resource data for the **message** resource.

You can further refine the conditions for a notification by using the `$filter` query parameter. See an [example](https://learn.microsoft.com/en-us/graph/outlook-change-notifications-overview?view=graph-rest-1.0#example-3-create-a-subscription-to-get-change-notifications-with-resource-data-for-a-message-based-on-a-condition).

One common application of `$filter` is to get notified upon a change in a specific resource property. For example, you can use `$filter` to subscribe to unread messages in a folder (the **isRead** property is `false`), and include all the change types:

*   A message added to or marked unread in the folder would trigger a `Created` notification.
*   Reading a message or marking it as read in the folder would trigger a `Deleted` notification.
*   A change to any property, other than **isRead**, of a **message** resource in the folder would trigger an `Updated` notification.

If you don't use a `$filter` when creating the subscription:

*   Adding a message to the folder would result in a `Created` notification.
*   Reading a message in the folder, marking the message as read, or changing any other property of a message in that folder would result in an `Updated` notification.
*   Deleting the message would result in a `Delete` notification.

The Outlook **contact**, **event**, and **message** resources also support subscribing to lifecycle notifications. Lifecycle notifications are needed in case your app gets their subscriptions removed or misses some change notifications. Apps should implement logic to detect and recover from the loss, and resume a continuous change notification flow. To learn more, see [subscribing to lifecycle notifications](https://learn.microsoft.com/en-us/graph/change-notifications-lifecycle-events).

Make sure to [extend](https://learn.microsoft.com/en-us/graph/api/subscription-update) a subscription before it expires. The maximum lifetime for a subscription without Outlook resource data can be found in the [subscription lifetime table](https://learn.microsoft.com/en-us/graph/change-notifications-overview#subscription-lifetime).

If you lose the permission granted earlier for a subscription and the subscription expires meanwhile, request permission again to [create](https://learn.microsoft.com/en-us/graph/api/subscription-post-subscriptions) a new subscription.

Depending on your subscription, notifications include resource data. Subscriptions with resource data allow you to get the resource payload along with the notification, avoiding the overhead for a separate API call to get the changed resource data.

The following is an example of the payload of a notification with resource data of a **message** resource. The **resource** and **resourceData** properties correspond to the **message** instance that triggered the notification. Use the **encryptedContent** property to decrypt the resource data.

```
{
    "value": [
      {
        "subscriptionId": "dfd11b2f-8222-4189-9545-4205c95d6235",
        "subscriptionExpirationDateTime": "2021-12-31T16:16:44.9907405+05:30",
        "changeType": "created",
        "resource": "Users('722effaf-0433-4272-9ac4-d5ec11c3cd77')/messages('AAMkAGUwNjQ4ZjIxLTQ3Y2Y8AAA=')",
        "clientState": "<<--SpecifiedClientState-->>",
        "tenantId": "<<--TenantForWhichNotificationWasSent-->>",
        "encryptedContent": {
          "data": "<<--EncryptedContent-->>",
          "dataKey": "<<--EnryptedDataKeyUsedForEncryptingContent-->>",
          "dataSignature": "Qw/9ubWeUYJPWWXvNiGgct2FkNG2MXTRm/BLUpJM66k=",
          "encryptionCertificateId": "<<--IdOfTheCertificateUsedForEncryptingDataKey-->>",
          "encryptionCertificateThumbprint": "<<--ThumbprintOfTheCertificateUsedForEncryptingDataKey-->>"
        },
        "resourceData": {
          "@odata.type": "#microsoft.graph.message",
          "@odata.id": "Users('722effaf-0433-4272-9ac4-d5ec11c3cd77')/messages('AAMkAGUwNjQ4ZjIxLTQ3Y2Y8AAA=')",
          "@odata.etag": "W/\"CQAAABYAAACQ2fKdhq8oSKEDSVrdi3lRAAGDUR8n\"",
          "id": "AAMkAGUwNjQ4ZjIxLTQ3Y2Y8AAA="
        }
      }
    ]
    "validationTokens": ["<<--ValidationTokens-->>"]
}
```

For details about how to validate tokens and decrypt the payload, see [Set up change notifications that include resource data](https://learn.microsoft.com/en-us/graph/change-notifications-with-resource-data).

The following is an example of a decrypted notification payload. The decrypted payload conforms to the Outlook [message](https://learn.microsoft.com/en-us/graph/api/resources/message) schema. The payload is similar to that returned by a [GET message](https://learn.microsoft.com/en-us/graph/api/message-get) operation. However, the notification payload contains only those properties specified with a `$select` parameter in the **resource** property of the subscription. Notification payloads for other Outlook resources like [contact](https://learn.microsoft.com/en-us/graph/api/resources/contact) and [event](https://learn.microsoft.com/en-us/graph/api/resources/event) follow their respective schemas.

```
{
    "receivedDateTime@odata.type":"#DateTimeOffset",
    "receivedDateTime":"2021-12-30T10:53:35Z",
    "subject":"TEST MESSAGE FOR RICH NOTIFICATIONS",
    "bodyPreview":"Hello,\r\n\r\nWhat\u2019s up?\r\n\r\nThanks\r\nMegan",
    "importance@odata.type":"#microsoft.graph.importance",
    "importance":"normal",
    "from": {
        "@odata.type":"#microsoft.graph.recipient",
        "emailAddress": {
            "@odata.type":"#microsoft.graph.emailAddress",
            "name":"Megan Brown",
            "address":"Megan.Brown@microsoft.com"
        }
    }
}
```

Notifications without resource data give you enough information to make GET calls to get the resource. Subscriptions for notifications without resource data don't require an encryption certificate, because the actual resource data is not sent over.

The next example shows the payload of a notification that corresponds to an Outlook **message** resource. It includes the **resource** and **resourceData** properties, which represent the resource that triggered the notification. Use the **resource** and **@odata.id** properties to make calls to Microsoft Graph to get the payload of the resource.

Note

GET calls always return the current state of the resource. If the resource is changed between the time the notification is sent and the time the resource is retrieved, the operation returns the state of the resource on retrieval.

```
"value": [
 {
   "subscriptionId": "c6126aa3-0ed8-412f-a988-71e6cee627c4",
   "subscriptionExpirationDateTime": "2022-01-02T03:12:18.2257768+05:30",
   "changeType": "created",
   "resource": "Users/622eaaff-0683-4862-9de4-f2ec83c2bd98/Messages/AAMkAGUwNjQ4ZjIxAAA=",
   "resourceData": {
     "@odata.type": "#Microsoft.Graph.Message",
     "@odata.id": "Users/622eaaff-0683-4862-9de4-f2ec83c2bd98/Messages/AAMkAGUwNjQ4ZjIAAA=",
     "@odata.etag": "W/\"CQAAABYAAACQ2fKdhq8oSKEDSVrdi3lRAAGDUUXn\"",
     "id": "AAMkAGUwNjQ4ZjIxAAA="
   },
   "clientState": "<<--SpecifiedClientState-->>",
   "tenantId": "<<--TenantForWhichNotificationWasSent-->>"
 }
]
```

The following example requests a notification for a message being created in the user's mailbox.

```
POST https://graph.microsoft.com/v1.0/subscriptions
Content-type: application/json
{
    "changeType": "created",
    "notificationUrl": "https://webhook.azurewebsites.net/api/send/myNotifyClient",
    "resource": "users/622eaaff-0683-4862-9de4-f2ec83c2bd98/messages",
    "expirationDateTime": "2021-07-07T21:42:18.2257768+00:00",
    "clientState": "secretClientState"
}
```

The following example shows the response.

> **Note:** The response object shown here might be shortened for readability.

```
HTTP/1.1 201 Created
Content-type: application/json

{
    "@odata.context": "https://graph.microsoft.com/v1.0/$metadata#subscriptions/$entity",
    "id": "5522bd62-7c96-4530-85b0-00b916f6151a",
    "resource": "users/622eaaff-0683-4862-9de4-f2ec83c2bd98/messages",
    "applicationId": "507c3b9a-67b8-463d-88a2-15a8cefb2111",
    "changeType": "created",
    "clientState": "secretClientState",
    "notificationUrl": "https://webhook.azurewebsites.net/api/send/myNotifyClient",
    "notificationQueryOptions": null,
    "notificationContentType": null,
    "lifecycleNotificationUrl": null,
    "expirationDateTime": "2022-01-01T21:42:18.2257768Z",
    "creatorId": "a4c7bd34-4f3b-46b7-a25d-b63c1e2a2842",
    "includeResourceData": null,
    "latestSupportedTlsVersion": "v1_2",
    "encryptionCertificate": null,
    "encryptionCertificateId": null,
    "notificationUrlAppId": null
}
```

The following example subscribes to notifications with resource data for a message being created in the user's mailbox. The properties of the **message** resource to be included in the notification payload are specified using the `$select` query parameter.

```
POST https://graph.microsoft.com/v1.0/subscriptions
Content-type: application/json
{
    "changeType": "created",
    "notificationUrl": "https://webhook.azurewebsites.net/api/send/myNotifyClient",
    "resource": "users/622eaaff-0683-4862-9de4-f2ec83c2bd98/messages?$select=Subject,bodyPreview,importance,receivedDateTime,from",
    "expirationDateTime": "2022-01-01T21:42:18.2257768+00:00",
    "clientState": "secretClientValue",
    "includeResourceData": true,
    "encryptionCertificate": "MIIDMzCCAhugAwIBAgIQE7D+++Dk1hKQBqWA==",
    "encryptionCertificateId": "testCertificateId"
}
```

The following example shows the response.

> **Note:** The response object shown here might be shortened for readability.

```
HTTP/1.1 201 Created
Content-type: application/json

{
    "@odata.context": "https://graph.microsoft.com/v1.0/$metadata#subscriptions/$entity",
    "id": "178eec5f-cf3c-4e7e-8a9c-8640deb5b5c5",
    "resource": "users/622eaaff-0683-4862-9de4-f2ec83c2bd98/messages?$select=Subject,bodyPreview,importance,receivedDateTime,from",
    "applicationId": "507c3b9a-67b8-463d-88a2-15a8cefb2111",
    "changeType": "created",
    "clientState": "secretClientValue",
    "notificationUrl": "https://webhook.azurewebsites.net/api/send/myNotifyClient",
    "notificationQueryOptions": null,
    "notificationContentType": null,
    "lifecycleNotificationUrl": null,
    "expirationDateTime": "2022-01-01T12:32:35.1582696Z",
    "creatorId": "a4c7bd34-4f3b-46b7-a25d-b63c1e2a2842",
    "includeResourceData": true,
    "latestSupportedTlsVersion": "v1_2",
    "encryptionCertificate": "MIIDMzCCAhugAwIBAgIQE7D+++Dk1hKQBqWA==",
    "encryptionCertificateId": "testCertificateId",
    "notificationUrlAppId": null
}
```

The following example subscribes to notifications with resource data for a message being created in the Drafts folder, containing one or more attachments, and of high importance.

```
POST https://graph.microsoft.com/v1.0/subscriptions
Content-type: application/json
{
    "changeType": "created",
    "notificationUrl": "https://webhook.azurewebsites.net/api/send/myNotifyClient",
    "resource": "me/mailfolders('Drafts')/messages?$select=Subject,bodyPreview&$filter=hasAttachments eq true AND importance eq 'High'",
    "expirationDateTime": "2022-01-01T21:42:18.2257768+00:00",
    "clientState": "secretClientValue",
    "includeResourceData": true,
    "encryptionCertificate": "MIIDMzCCAhugAwIBAgIQE7D+++Dk1hKQBqWA==",
    "encryptionCertificateId": "testCertificateId"
}
```

The following example shows the response.

> **Note:** The response object shown here might be shortened for readability.

```
HTTP/1.1 201 Created
Content-type: application/json

{
    "@odata.context": "https://graph.microsoft.com/v1.0/$metadata#subscriptions/$entity",
    "id": "239dbc5f-cf3c-4e7e-8c9c-3340abc5b5c5",
    "resource": "me/mailfolders('Drafts')/messages?$select=Subject,bodyPreview&$filter=hasAttachments eq true AND importance eq 'High'",
    "applicationId": "507c3b9a-67b8-463d-88a2-15a8cefb2111",
    "changeType": "created",
    "clientState": "secretClientValue",
    "notificationUrl": "https://webhook.azurewebsites.net/api/send/myNotifyClient",
    "notificationQueryOptions": null,
    "notificationContentType": null,
    "lifecycleNotificationUrl": null,
    "expirationDateTime": "2022-01-20T12:32:35.1582696Z",
    "creatorId": "a4c7bd34-4f3b-46b7-a25d-b63c1e2a2842",
    "includeResourceData": true,
    "latestSupportedTlsVersion": "v1_2",
    "encryptionCertificate": "MIIDMzCCAhugAwIBAgIQE7D+++Dk1hKQBqWA==",
    "encryptionCertificateId": "testCertificateId",
    "notificationUrlAppId": null
}
```

*   [Microsoft Graph change notifications](https://learn.microsoft.com/en-us/graph/change-notifications-overview)
*   [Set up change notifications that include resource data](https://learn.microsoft.com/en-us/graph/change-notifications-with-resource-data)
*   [Outlook mail API overview](https://learn.microsoft.com/en-us/graph/outlook-mail-concept-overview)
*   [Outlook contacts API overview](https://learn.microsoft.com/en-us/graph/outlook-contacts-concept-overview)
*   [Outlook calendar API overview](https://learn.microsoft.com/en-us/graph/outlook-calendar-concept-overview)




# SOURCE: https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0
---
Title: singleValueLegacyExtendedProperty resource type - Microsoft Graph v1.0

URL Source: https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0

Markdown Content:
singleValueLegacyExtendedProperty resource type - Microsoft Graph v1.0 | Microsoft Learn
===============

[Skip to main content](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0#main)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0#)

Microsoft Build 2026
--------------------

June 2-3, 2026

Go deep on real code and real systems in San Francisco and online

[Learn more](https://aka.ms/MSBuild_FY26_BN_MSLearn_Hero)

Dismiss alert

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0#)

![Image 1](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0)

![Image 2](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0#)

![Image 3](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0)

![Image 4](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0#)

[Microsoft Graph](https://learn.microsoft.com/en-us/graph/)
*   [Guides](https://learn.microsoft.com/en-us/graph/overview)
*   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
*   Resources
    *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
    *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
    *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
    *   [Community calls](https://aka.ms/M365DevCalls)
    *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
    *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
    *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
    *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
    *   [Support](https://developer.microsoft.com/en-us/graph/support)
    *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
    *   Developer program
        *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
        *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
        *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
        *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

*   More
    *   [Guides](https://learn.microsoft.com/en-us/graph/overview)
    *   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
    *   Resources
        *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
        *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
        *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
        *   [Community calls](https://aka.ms/M365DevCalls)
        *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
        *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
        *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
        *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
        *   [Support](https://developer.microsoft.com/en-us/graph/support)
        *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
        *   Developer program
            *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
            *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
            *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
            *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

[Download SDKs](https://learn.microsoft.com/graph/sdks/sdks-overview)[Open Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer)

Version Microsoft Graph REST API v1.0
*   [1.0](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0)
*   [beta](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-beta)

Search 

 Suggestions will filter as you type 

*   [Overview of Microsoft Graph](https://learn.microsoft.com/en-us/graph/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [What's new](https://learn.microsoft.com/en-us/graph/whats-new-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [API changelog](https://developer.microsoft.com/en-us/graph/changelog)
*   [Quick start](https://developer.microsoft.com/en-us/graph/quick-start)
*   [Authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference?view=graph-rest-1.0)
*   [Use the API](https://learn.microsoft.com/en-us/graph/use-the-api?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use SDKs](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use the toolkit](https://learn.microsoft.com/en-us/graph/toolkit/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Deploy with Bicep](https://learn.microsoft.com/en-us/graph/templates?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Known issues](https://developer.microsoft.com/graph/known-issues)
*   [Errors](https://learn.microsoft.com/en-us/graph/errors?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   API v1.0 reference
    *   [Overview](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0&preserve-view=true)
    *   Users
    *   Groups
    *   Applications
    *   Agents
    *   Backup storage
    *   Calendars
        *   [Overview](https://learn.microsoft.com/en-us/graph/api/resources/calendar-overview?view=graph-rest-1.0)
        *   Calendar
        *   Event
        *   Event message
        *   Attachment
        *   File attachment
        *   Item attachment
        *   Reference attachment
        *   Calendar group
        *   Calendar permission
        *   Outlook category
        *   Extended properties
            *   [Overview](https://learn.microsoft.com/en-us/graph/api/resources/extended-properties-overview?view=graph-rest-1.0)
            *   Single value legacy extended property
                *   [Single value legacy extended property](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0)
                *   [Create single-value property](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-post-singlevalueextendedproperties?view=graph-rest-1.0)
                *   [Get single-value property](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-get?view=graph-rest-1.0)

            *   Multivalue legacy extended property

        *   Places
        *   Work hours and locations

    *   Change notifications
    *   Compliance
    *   Cross-device experiences
    *   Customer booking
    *   Device and app management
    *   Education
    *   Employee experience
    *   Extensions
    *   External data connections
    *   Files
    *   Identity and access
    *   Mail
    *   Notes
    *   People and workplace intelligence
    *   Personal contacts
    *   Reports
    *   Partner billing reports
    *   Search
    *   Security
    *   Sites and lists
    *   Tasks and plans
    *   Teamwork and communications
    *   To-do tasks
    *   Workbooks and charts

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

Ask Learn Ask Learn Focus mode

Table of contents[Read in English](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0)Add to Collections Add to plan[Edit](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/v1.0/resources/singlevaluelegacyextendedproperty.md)

* * *

#### Share via

[Facebook](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Fsinglevaluelegacyextendedproperty%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Dfacebook)[x.com](https://twitter.com/intent/tweet?original_referer=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Fsinglevaluelegacyextendedproperty%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Dtwitter&tw_p=tweetbutton&url=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Fsinglevaluelegacyextendedproperty%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Dtwitter)[LinkedIn](https://www.linkedin.com/feed/?shareActive=true&text=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Fsinglevaluelegacyextendedproperty%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Dlinkedin)[Email](mailto:?subject=%5BShared%20Article%5D%20singleValueLegacyExtendedProperty%20resource%20type%20-%20Microsoft%20Graph%20v1.0%20%7C%20Microsoft%20Learn&body=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Fsinglevaluelegacyextendedproperty%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Demail)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0#) or [changing directories](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0).

singleValueLegacyExtendedProperty resource type
===============================================

Feedback

 Summarize this article for me 

In this article
---------------

1.   [Methods](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0#methods)
2.   [Properties](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0#properties)
3.   [Relationships](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0#relationships)
4.   [JSON representation](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0#json-representation)

Namespace: microsoft.graph

An extended property that contains a single value.

See [Extended properties overview](https://learn.microsoft.com/en-us/graph/api/resources/extended-properties-overview?view=graph-rest-1.0) for more information about when to use open extensions or extended properties, and how to specify extended properties.

[](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0#methods)
Methods
-------

Expand table

| Method | Return Type | Description |
| --- | --- | --- |
| [Create single-value property](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-post-singlevalueextendedproperties?view=graph-rest-1.0) | A supported resource instance: [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0), [mailFolder](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0), [event](https://learn.microsoft.com/en-us/graph/api/resources/event?view=graph-rest-1.0), [calendar](https://learn.microsoft.com/en-us/graph/api/resources/calendar?view=graph-rest-1.0), [contact](https://learn.microsoft.com/en-us/graph/api/resources/contact?view=graph-rest-1.0), or [contactFolder](https://learn.microsoft.com/en-us/graph/api/resources/contactfolder?view=graph-rest-1.0), but not group [post](https://learn.microsoft.com/en-us/graph/api/resources/post?view=graph-rest-1.0). | Create a **singleValueLegacyExtendedProperty** in a new or existing instance of a supported resource. |
| [Get single-value property](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-get?view=graph-rest-1.0) | One or a collection of supported resource instance ([message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0), [mailFolder](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0), [event](https://learn.microsoft.com/en-us/graph/api/resources/event?view=graph-rest-1.0), [calendar](https://learn.microsoft.com/en-us/graph/api/resources/calendar?view=graph-rest-1.0), [contact](https://learn.microsoft.com/en-us/graph/api/resources/contact?view=graph-rest-1.0), [contactFolder](https://learn.microsoft.com/en-us/graph/api/resources/contactfolder?view=graph-rest-1.0), or group [post](https://learn.microsoft.com/en-us/graph/api/resources/post?view=graph-rest-1.0)), or one such instance expanded with a [singleValueLegacyExtendedProperty](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0) object. | Get a resource instance with an extended property using `$expand` or `$filter`. |

[](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0#properties)
Properties
----------

Expand table

| Property | Type | Description |
| --- | --- | --- |
| id | string | The property ID used to identify the property. Read-only. |
| value | string | A property value. |

[](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0#relationships)
Relationships
-------------

None

[](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0#json-representation)
JSON representation
-------------------

The following JSON representation shows the resource type.

 JSON 

Copy

```json
{
  "id": "string (identifier)",
  "value": "string"
}
```

* * *

Feedback
--------

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

* * *

Additional resources
--------------------

Events

[AI Apps & Agents Dev Days](https://aka.ms/AIAppsandAgentsLearn)

Mar 16, 8 AM - Mar 16, 8 AM

Experiment with what's next in AI-driven apps and agent design

[Register now](https://aka.ms/AIAppsandAgentsLearn)

* * *

*   Last updated on 05/24/2024

In this article
---------------

1.   [Methods](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0#methods)
2.   [Properties](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0#properties)
3.   [Relationships](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0#relationships)
4.   [JSON representation](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0#json-representation)

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

Ask Learn
---------

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Fsinglevaluelegacyextendedproperty%3Fview%3Dgraph-rest-1.0)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-post-singlevalueextendedproperties?view=graph-rest-1.0
---
Title: Create single-value extended property - Microsoft Graph v1.0

URL Source: https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-post-singlevalueextendedproperties?view=graph-rest-1.0

Published Time: Wed, 23 Jul 2025 10:08:04 GMT

Markdown Content:
Namespace: microsoft.graph

Create one or more single-value extended properties in a new or existing instance of a resource.

The following user resources are supported:

*   [calendar](https://learn.microsoft.com/en-us/graph/api/resources/calendar?view=graph-rest-1.0)
*   [contact](https://learn.microsoft.com/en-us/graph/api/resources/contact?view=graph-rest-1.0)
*   [contactFolder](https://learn.microsoft.com/en-us/graph/api/resources/contactfolder?view=graph-rest-1.0)
*   [event](https://learn.microsoft.com/en-us/graph/api/resources/event?view=graph-rest-1.0)
*   [mailFolder](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0)
*   [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0)

The following group resources:

*   group [calendar](https://learn.microsoft.com/en-us/graph/api/resources/calendar?view=graph-rest-1.0)
*   group [event](https://learn.microsoft.com/en-us/graph/api/resources/event?view=graph-rest-1.0)
*   group [post](https://learn.microsoft.com/en-us/graph/api/resources/post?view=graph-rest-1.0)

See [Extended properties overview](https://learn.microsoft.com/en-us/graph/api/resources/extended-properties-overview?view=graph-rest-1.0) for more information about when to use open extensions or extended properties, and how to specify extended properties.

This API is available in the following [national cloud deployments](https://learn.microsoft.com/en-us/graph/deployments).

| Global service | US Government L4 | US Government L5 (DOD) | China operated by 21Vianet |
| --- | --- | --- | --- |
| ✅ | ✅ | ✅ | ✅ |

Depending on the resource you're creating the extended property in and the permission type (delegated or application) you request, the permission specified in the following table is the minimum required to call this API. To learn more, including how to choose permissions, see [Permissions](https://learn.microsoft.com/en-us/graph/permissions-reference).

| Supported resource | Delegated (work or school account) | Delegated (personal Microsoft account) | Application |
| --- | --- | --- | --- |
| [calendar](https://learn.microsoft.com/en-us/graph/api/resources/calendar?view=graph-rest-1.0) | Calendars.ReadWrite | Calendars.ReadWrite | Calendars.ReadWrite |
| [contact](https://learn.microsoft.com/en-us/graph/api/resources/contact?view=graph-rest-1.0) | Contacts.ReadWrite | Contacts.ReadWrite | Contacts.ReadWrite |
| [contactFolder](https://learn.microsoft.com/en-us/graph/api/resources/contactfolder?view=graph-rest-1.0) | Contacts.ReadWrite | Contacts.ReadWrite | Contacts.ReadWrite |
| [event](https://learn.microsoft.com/en-us/graph/api/resources/event?view=graph-rest-1.0) | Calendars.ReadWrite | Calendars.ReadWrite | Calendars.ReadWrite |
| group [calendar](https://learn.microsoft.com/en-us/graph/api/resources/calendar?view=graph-rest-1.0) | Group.ReadWrite.All | Not supported | Not supported |
| group [event](https://learn.microsoft.com/en-us/graph/api/resources/event?view=graph-rest-1.0) | Group.ReadWrite.All | Not supported | Not supported |
| group [post](https://learn.microsoft.com/en-us/graph/api/resources/post?view=graph-rest-1.0) | Group.ReadWrite.All | Not supported | Not supported |
| [mailFolder](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0) | Mail.ReadWrite | Mail.ReadWrite | Mail.ReadWrite |
| [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0) | Mail.ReadWrite | Mail.ReadWrite | Mail.ReadWrite |

You can create extended properties in a new or existing resource instance.

To create one or more extended properties in a _new_ resource instance, use the same REST request as creating the instance, and include the properties of the new resource instance _and extended property_ in the request body. Some resources support creation in more than one way. For more information on creating these resource instances, see the corresponding articles for creating a [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0), [mailFolder](https://learn.microsoft.com/en-us/graph/api/user-post-mailfolders?view=graph-rest-1.0), [event](https://learn.microsoft.com/en-us/graph/api/user-post-events?view=graph-rest-1.0), [calendar](https://learn.microsoft.com/en-us/graph/api/user-post-calendars?view=graph-rest-1.0), [contact](https://learn.microsoft.com/en-us/graph/api/user-post-contacts?view=graph-rest-1.0), [contactFolder](https://learn.microsoft.com/en-us/graph/api/user-post-contactfolders?view=graph-rest-1.0), [group event](https://learn.microsoft.com/en-us/graph/api/group-post-events?view=graph-rest-1.0), and [group post](https://learn.microsoft.com/en-us/graph/api/resources/post?view=graph-rest-1.0).

The following is the syntax of the requests.

```
POST /me/messages
POST /users/{id|userPrincipalName}/messages
POST /me/mailFolders/{id}/messages

POST /me/mailFolders
POST /users/{id|userPrincipalName}/mailFolders

POST /me/events
POST /users/{id|userPrincipalName}/events

POST /me/calendars
POST /users/{id|userPrincipalName}/calendars

POST /me/contacts
POST /users/{id|userPrincipalName}/contacts

POST /me/contactFolders
POST /users/{id|userPrincipalName}/contactFolders

POST /groups/{id}/events

POST /groups/{id}/threads/{id}/posts/{id}/reply
POST /groups/{id}/conversations/{id}/threads/{id}/posts/{id}/reply
POST /groups/{id}/threads/{id}/reply
POST /groups/{id}/conversations/{id}/threads/{id}/reply
POST /groups/{id}/threads
POST /groups/{id}/conversations
```

Note

Calling the `/me` endpoint requires a signed-in user and therefore a delegated permission. Application permissions aren't supported when using the `/me` endpoint.

To create one or more extended properties in an existing resource instance, specify the instance in the request, and include the extended property in the request body.

**Note** You can't create an extended property in an existing group post.

```
PATCH /me/messages/{id}
PATCH /users/{id|userPrincipalName}/messages/{id}
PATCH /me/mailFolders/{id}/messages/{id}

PATCH /me/mailFolders/{id}
PATCH /users/{id|userPrincipalName}/mailFolders/{id}

PATCH /me/events/{id}
PATCH /users/{id|userPrincipalName}/events/{id}

PATCH /me/calendars/{id}
PATCH /users/{id|userPrincipalName}/calendars/{id}

PATCH /me/contacts/{id}
PATCH /users/{id|userPrincipalName}/contacts/{id}

PATCH /me/contactFolders/{id}
PATCH /users/{id|userPrincipalName}/contactFolders/{id}

PATCH /groups/{id}/events/{id}
```

Note

Calling the `/me` endpoint requires a signed-in user and therefore a delegated permission. Application permissions aren't supported when using the `/me` endpoint.

| Name | Value |
| --- | --- |
| Authorization | Bearer {token}. Required. Learn more about [authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/auth-concepts). |
| Content-Type | application/json |

Provide a JSON body of each [singleValueLegacyExtendedProperty](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0) object in the **singleValueExtendedProperties** collection property of the resource instance.

| Property | Type | Description |
| --- | --- | --- |
| singleValueExtendedProperties | [singleValueLegacyExtendedProperty](https://learn.microsoft.com/en-us/graph/api/resources/singlevaluelegacyextendedproperty?view=graph-rest-1.0) collection | An array of one or more single-valued extended properties. |
| id | String | For each property in the **singleValueExtendedProperties** collection, specify this to identify the property. It must follow one of the supported formats. See [Outlook extended properties overview](https://learn.microsoft.com/en-us/graph/api/resources/extended-properties-overview?view=graph-rest-1.0) for more information. Required. |
| value | string | For each property in the **singleValueExtendedProperties** collection, specify the property value. Required. |

When creating an extended property in a _new_ resource instance, in addition to the new **singleValueExtendedProperties** collection, provide a JSON representation of that resource instance (that is, a [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0), [mailFolder](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0), [event](https://learn.microsoft.com/en-us/graph/api/resources/event?view=graph-rest-1.0), etc.)

An operation successful in creating an extended property in a new resource instance returns `201 Created`, except in a new group post, depending on the method used, the operation can return `200 OK` or `202 Accepted`.

In an existing resource instance, a successful create operation returns `200 OK`.

When creating an extended property, the response includes only the new or existing instance but not the new extended property. To see the newly created extended property, [get the instance expanded with the extended property](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-get?view=graph-rest-1.0).

When creating an extended property in a _new_[group post](https://learn.microsoft.com/en-us/graph/api/resources/post?view=graph-rest-1.0) by replying to a thread or post, the response includes only a response code but not the new post nor the extended property.

The first example creates a new event and a single-value extended property in the same POST operation. Apart from the properties you'd normally include for a new event, the request body includes the **singleValueExtendedProperties** collection that contains one single-value extended property, and the following for the property:

*   **id** specifies the property type as `String`, the GUID, and the property named `Fun`.
*   **value** specifies `Food` as the value of the `Fun` property.

*   [HTTP](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-post-singlevalueextendedproperties?view=graph-rest-1.0#tabpanel_1_http)
*   [C#](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-post-singlevalueextendedproperties?view=graph-rest-1.0#tabpanel_1_csharp)
*   [Go](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-post-singlevalueextendedproperties?view=graph-rest-1.0#tabpanel_1_go)
*   [Java](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-post-singlevalueextendedproperties?view=graph-rest-1.0#tabpanel_1_java)
*   [JavaScript](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-post-singlevalueextendedproperties?view=graph-rest-1.0#tabpanel_1_javascript)
*   [PHP](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-post-singlevalueextendedproperties?view=graph-rest-1.0#tabpanel_1_php)
*   [PowerShell](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-post-singlevalueextendedproperties?view=graph-rest-1.0#tabpanel_1_powershell)
*   [Python](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-post-singlevalueextendedproperties?view=graph-rest-1.0#tabpanel_1_python)

```
POST https://graph.microsoft.com/v1.0/me/events
Content-Type: application/json

{
  "subject": "Celebrate Thanksgiving",
  "body": {
    "contentType": "HTML",
    "content": "Let's get together!"
  },
  "start": {
      "dateTime": "2015-11-26T18:00:00",
      "timeZone": "Pacific Standard Time"
  },
  "end": {
      "dateTime": "2015-11-26T23:00:00",
      "timeZone": "Pacific Standard Time"
  },
  "attendees": [
    {
      "emailAddress": {
        "address": "Terrie@contoso.com",
        "name": "Terrie Barrera"
      },
      "type": "Required"
    }
  ],
  "singleValueExtendedProperties": [
     {
           "id":"String {66f5a359-4659-4830-9070-00040ec6ac6e} Name Fun",
           "value":"Food"
     }
  ]
}
```

A successful response is indicated by an `HTTP 201 Created` response code, and includes the new event in the response body, similar to the response from [creating just an event](https://learn.microsoft.com/en-us/graph/api/user-post-events?view=graph-rest-1.0). The response doesn't include any newly created extended properties.

To see the newly created extended property, [get the event expanded with the extended property](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-get?view=graph-rest-1.0).

```
HTTP/1.1 201 Created
Content-Type: application/json

{
    "@odata.context": "https://graph.microsoft.com/v1.0/$metadata#users('c71-86a-a0-92-906ba')/events/$entity",
    "@odata.etag": "W/\"oBeN/g==\"",
    "id": "AAMkADI4Yzc5AABVNeEhAAA=",
    "createdDateTime": "2023-06-26T15:46:00.9307807Z",
    "lastModifiedDateTime": "2023-06-26T15:46:02.0775731Z",
    "changeKey": "oBEEg==",
    "categories": [],
    "transactionId": null,
    "originalStartTimeZone": "Pacific Standard Time",
    "originalEndTimeZone": "Pacific Standard Time",
    "iCalUId": "04049ACBF84A7AC7CB34D",
    "reminderMinutesBeforeStart": 15,
    "isReminderOn": true,
    "hasAttachments": false,
    "subject": "Celebrate Thanksgiving",
    "bodyPreview": "Let's get together!",
    "importance": "normal",
    "sensitivity": "normal",
    "isAllDay": false,
    "isCancelled": false,
    "isOrganizer": true,
    "responseRequested": true,
    "seriesMasterId": null,
    "showAs": "busy",
    "type": "singleInstance",
    "webLink": "https://outlook.office365.com/owa/?itemid=AAMkAA%3D&exvsurl=1&path=/calendar/item",
    "onlineMeetingUrl": null,
    "isOnlineMeeting": false,
    "onlineMeetingProvider": "unknown",
    "allowNewTimeProposals": true,
    "occurrenceId": null,
    "isDraft": false,
    "hideAttendees": false,
    "responseStatus": {
        "response": "organizer",
        "time": "0001-01-01T00:00:00Z"
    },
    "body": {
        "contentType": "html",
        "content": "<html><head><meta http-equiv=\"Content-Type\" content=\"text/html; charset=utf-8\"></head><body>Let's get together!</body></html>"
    },
    "start": {
        "dateTime": "2015-11-26T18:00:00.0000000",
        "timeZone": "Pacific Standard Time"
    },
    "end": {
        "dateTime": "2015-11-26T23:00:00.0000000",
        "timeZone": "Pacific Standard Time"
    },
    "location": {
        "displayName": "",
        "locationType": "default",
        "uniqueIdType": "unknown",
        "address": {},
        "coordinates": {}
    },
    "locations": [],
    "recurrence": null,
    "attendees": [
        {
            "type": "required",
            "status": {
                "response": "none",
                "time": "0001-01-01T00:00:00Z"
            },
            "emailAddress": {
                "name": "Terrie Barrera",
                "address": "Terrie@contoso.com"
            }
        }
    ],
    "organizer": {
        "emailAddress": {
            "name": "MOD Administrator",
            "address": "admin@contoso.com"
        }
    },
    "onlineMeeting": null
}
```

The second example creates one single-value extended property for the specified existing message. That extended property is the only element in the **singleValueExtendedProperties** array. The request body includes the following for the extended property:

*   **id** specifies the property type as `String`, the GUID, and the property named `Color`.
*   **value** specifies `Green` as the value of the `Color` property.

*   [HTTP](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-post-singlevalueextendedproperties?view=graph-rest-1.0#tabpanel_2_http)
*   [C#](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-post-singlevalueextendedproperties?view=graph-rest-1.0#tabpanel_2_csharp)
*   [Go](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-post-singlevalueextendedproperties?view=graph-rest-1.0#tabpanel_2_go)
*   [Java](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-post-singlevalueextendedproperties?view=graph-rest-1.0#tabpanel_2_java)
*   [JavaScript](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-post-singlevalueextendedproperties?view=graph-rest-1.0#tabpanel_2_javascript)
*   [PHP](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-post-singlevalueextendedproperties?view=graph-rest-1.0#tabpanel_2_php)
*   [PowerShell](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-post-singlevalueextendedproperties?view=graph-rest-1.0#tabpanel_2_powershell)
*   [Python](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-post-singlevalueextendedproperties?view=graph-rest-1.0#tabpanel_2_python)

```
PATCH https://graph.microsoft.com/v1.0/me/messages/AAMkAGE1M2_bs88AACHsLqWAAA=
Content-Type: application/json

{
  "singleValueExtendedProperties": [
      {
         "id":"String {66f5a359-4659-4830-9070-00047ec6ac6e} Name Color",
         "value":"Green"
      }
    ]
}
```

A successful response is indicated by an `HTTP 200 OK` response code, and includes the specified message in the response body, similar to the response from [updating a message](https://learn.microsoft.com/en-us/graph/api/message-update?view=graph-rest-1.0). The response doesn't include the newly created extended property.

To see the newly created extended property, [get the message expanded with the extended property](https://learn.microsoft.com/en-us/graph/api/singlevaluelegacyextendedproperty-get?view=graph-rest-1.0).

```
HTTP/1.1 200 OK
Content-type: application/json

{
    "@odata.context": "https://graph.microsoft.com/v1.0/$metadata#users('3cc-ad3-4b9-9a-54')/messages/$entity",
    "@odata.etag": "W/\"CQAAABTiMty\"",
    "id": "AAMkADQzZ1NzItKbS4P8E6VEAAA3LwToAAA=",
    "createdDateTime": "2023-05-12T15:55:56Z",
    "lastModifiedDateTime": "2023-06-23T17:45:43Z",
    "changeKey": "CQAAAAABTiMty",
    "categories": [],
    "receivedDateTime": "2023-05-12T15:55:57Z",
    "sentDateTime": "2023-05-12T15:55:48Z",
    "hasAttachments": false,
    "internetMessageId": "<odspmicro-PlannerDueDate-06c7f00e-6b5f793846-DispatchToRecipients-PreprocessPayload-r0-SendEmail@59C185B>",
    "subject": "You have upcoming tasks due",
    "bodyPreview": "Hi Alex. You have 2 tasks due.        You have upcoming tasksSubmit your expensesIn the plan  Event Plan        5/19/2023Due in 7 daysSubmit your expensesIn the plan  Event Plan        5/19/2023Due in 7 daysView tasks in  Microsoft To ",
    "importance": "normal",
    "parentFolderId": "AQMkc0BAIptLg-wTpUQAAAIBDAAAAA==",
    "conversationId": "AAQkADQzZmJLgzlRSFD0=",
    "conversationIndex": "AQHIUPQ==",
    "isDeliveryReceiptRequested": null,
    "isReadReceiptRequested": false,
    "isRead": false,
    "isDraft": false,
    "webLink": "https://outlook.office365.com/owa/?ItemID=AAP8E6vsurl=1&viewmodel=ReadMessageItem",
    "inferenceClassification": "focused",
    "body": {
        "contentType": "html",
        "content": "<html aria-hidden=\"true\" role=\"presentation\" height=\"1\" width=\"1\"></html>"
    },
    "sender": {
        "emailAddress": {
            "name": "Microsoft on behalf of your organization",
            "address": "noreply@planner.office365.com"
        }
    },
    "from": {
        "emailAddress": {
            "name": "Microsoft on behalf of your organization",
            "address": "noreply@planner.office365.com"
        }
    },
    "toRecipients": [
        {
            "emailAddress": {
                "name": "Alex Wilber",
                "address": "AlexW@contoso.com"
            }
        }
    ],
    "ccRecipients": [],
    "bccRecipients": [],
    "replyTo": [],
    "flag": {
        "flagStatus": "notFlagged"
    }
}
```




# SOURCE: https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0
---
Title: openTypeExtension resource type (open extensions) - Microsoft Graph v1.0

URL Source: https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0

Published Time: Mon, 24 Nov 2025 23:25:41 GMT

Markdown Content:
openTypeExtension resource type (open extensions) - Microsoft Graph v1.0 | Microsoft Learn
===============

[Skip to main content](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#main)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#)

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#)

![Image 1](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0)

![Image 2](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#)

![Image 3](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0)

![Image 4](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#)

[Microsoft Graph](https://learn.microsoft.com/en-us/graph/)
*   [Guides](https://learn.microsoft.com/en-us/graph/overview)
*   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
*   Resources
    *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
    *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
    *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
    *   [Community calls](https://aka.ms/M365DevCalls)
    *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
    *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
    *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
    *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
    *   [Support](https://developer.microsoft.com/en-us/graph/support)
    *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
    *   Developer program
        *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
        *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
        *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
        *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

*   More
    *   [Guides](https://learn.microsoft.com/en-us/graph/overview)
    *   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
    *   Resources
        *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
        *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
        *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
        *   [Community calls](https://aka.ms/M365DevCalls)
        *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
        *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
        *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
        *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
        *   [Support](https://developer.microsoft.com/en-us/graph/support)
        *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
        *   Developer program
            *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
            *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
            *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
            *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

[Download SDKs](https://learn.microsoft.com/graph/sdks/sdks-overview)[Open Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer)

Version

Search 

 Suggestions will filter as you type 

*   [Overview of Microsoft Graph](https://learn.microsoft.com/en-us/graph/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [What's new](https://learn.microsoft.com/en-us/graph/whats-new-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [API changelog](https://developer.microsoft.com/en-us/graph/changelog)
*   [Quick start](https://developer.microsoft.com/en-us/graph/quick-start)
*   [Authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference?view=graph-rest-1.0)
*   [Use the API](https://learn.microsoft.com/en-us/graph/use-the-api?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use SDKs](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use the toolkit](https://learn.microsoft.com/en-us/graph/toolkit/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Deploy with Bicep](https://learn.microsoft.com/en-us/graph/templates?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Known issues](https://developer.microsoft.com/graph/known-issues)
*   [Errors](https://learn.microsoft.com/en-us/graph/errors?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   API v1.0 reference
    *   [Overview](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0&preserve-view=true)
    *   Users
    *   Groups
    *   Applications
    *   Agents
    *   Backup storage
    *   Calendars
    *   Change notifications
    *   Compliance
    *   Cross-device experiences
    *   Customer booking
    *   Device and app management
    *   Education
    *   Employee experience
    *   Extensions
        *   [Overview](https://learn.microsoft.com/en-us/graph/extensibility-overview?context=graph%2Fapi%2F1.0&preserve-view=true)
        *   Directory extension
        *   Open type extension
            *   [Open type extension](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0)
            *   [Create](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0)
            *   [Get](https://learn.microsoft.com/en-us/graph/api/opentypeextension-get?view=graph-rest-1.0)
            *   [Update](https://learn.microsoft.com/en-us/graph/api/opentypeextension-update?view=graph-rest-1.0)
            *   [Delete](https://learn.microsoft.com/en-us/graph/api/opentypeextension-delete?view=graph-rest-1.0)

        *   Schema extension

    *   External data connections
    *   Files
    *   Identity and access
    *   Mail
    *   Notes
    *   People and workplace intelligence
    *   Personal contacts
    *   Reports
    *   Partner billing reports
    *   Search
    *   Security
    *   Sites and lists
    *   Tasks and plans
    *   Teamwork and communications
    *   To-do tasks
    *   Workbooks and charts

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

Ask Learn Ask Learn Focus mode

Table of contents[Read in English](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0)Add to Collections Add to plan[Edit](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/v1.0/resources/opentypeextension.md)

* * *

#### Share via

[Facebook](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Fopentypeextension%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Dfacebook)[x.com](https://twitter.com/intent/tweet?original_referer=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Fopentypeextension%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Dtwitter&tw_p=tweetbutton&url=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Fopentypeextension%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Dtwitter)[LinkedIn](https://www.linkedin.com/feed/?shareActive=true&text=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Fopentypeextension%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Dlinkedin)[Email](mailto:?subject=%5BShared%20Article%5D%20openTypeExtension%20resource%20type%20(open%20extensions)%20-%20Microsoft%20Graph%20v1.0%20%7C%20Microsoft%20Learn&body=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Fopentypeextension%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Demail)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#) or [changing directories](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0).

openTypeExtension resource type (open extensions)
=================================================

Feedback

 Summarize this article for me 

In this article
---------------

1.   [Methods](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#methods)
2.   [Properties](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#properties)
3.   [Relationships](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#relationships)
4.   [JSON representation](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#json-representation)
5.   [Related content](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#related-content)

Namespace: microsoft.graph

Represents open extensions (also known as open type extensions, and formerly known as Office 365 data extensions), an [extensibility option](https://learn.microsoft.com/en-us/graph/extensibility-overview) that provides an easy way to directly add untyped properties to a resource in Microsoft Graph.

Any open extension added to a resource shows up in the **extensions** navigation property. Each extension has an **extensionName** property that is the only predefined, writable property for all extensions, along with your custom data. One way to help make sure extension names are unique is to use a reverse domain name system (DNS) format that is dependent on _your own domain_, for example, `com.contoso.ContactInfo`. **Don't use** the Microsoft domain (`com.microsoft` or `com.onmicrosoft`) in an extension name.

Derives from the [extension](https://learn.microsoft.com/en-us/graph/api/resources/extension?view=graph-rest-1.0) abstract type.

The following resources support open extension:

*   [user](https://learn.microsoft.com/en-us/graph/api/resources/user)
*   [group](https://learn.microsoft.com/en-us/graph/api/resources/group)

*   [contact](https://learn.microsoft.com/en-us/graph/api/resources/contact)
*   [device](https://learn.microsoft.com/en-us/graph/api/resources/device)
*   [event](https://learn.microsoft.com/en-us/graph/api/resources/event) for both user and group calendars
*   [message](https://learn.microsoft.com/en-us/graph/api/resources/message)
*   [organization](https://learn.microsoft.com/en-us/graph/api/resources/organization)
*   [post](https://learn.microsoft.com/en-us/graph/api/resources/post)
*   [todoTask](https://learn.microsoft.com/en-us/graph/api/resources/todotask?view=graph-rest-1.0)
*   [todoTaskList](https://learn.microsoft.com/en-us/graph/api/resources/todotasklist?view=graph-rest-1.0)

> **Note:** * Due to an existing service limitation, delegates can't create open extension-appended events in shared mailbox calendars. Attempts to do so will result in an `ErrorAccessDenied` response.

For more information about Microsoft Graph extensibility including limits for open extensions, see [Add custom properties to resources using extensions](https://learn.microsoft.com/en-us/graph/extensibility-overview) and [Add custom data to users using open extensions](https://learn.microsoft.com/en-us/graph/extensibility-open-users).

[](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#outlook-specific-considerations)
### Outlook-specific considerations

Each open extension on an Outlook resource (event, message, or personal contact) is stored in a [MAPI named property](https://learn.microsoft.com/en-us/office/client-developer/outlook/mapi/mapi-named-properties). When you create open extensions for Outlook, consider that MAPI named properties are a finite resource in a user's mailbox. When a user's named property quota is exhausted, you can't create anymore named properties for that user. This can result in unexpected behavior from clients that rely on named properties to function.

Apply the following guidelines when you create open extensions on Outlook resources:

*   Create the minimum number of extensions required. Most applications should require no more than one extension. Extensions have no defined properties or structure, so you can store multiple values in a single extension.
*   Avoid naming extensions in a variable manner (such as based on user input, etc.). Each time an open extension is created with a new name that hasn't been used in a user's mailbox before, a new MAPI named property is created. Removing the extension doesn't remove the named property.

[](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#use-open-extensions-for-outlook-resources-or-extended-properties)
### Use open extensions (for Outlook resources) or extended properties

Open extensions are the recommended solution for most scenarios involving storing and accessing custom data. If, however, you need to access custom data for Outlook MAPI properties that aren't already exposed through the [Microsoft Graph API metadata](https://learn.microsoft.com/en-us/graph/traverse-the-graph#microsoft-graph-api-metadata), you can use [extended properties and its REST API](https://learn.microsoft.com/en-us/graph/api/resources/extended-properties-overview?view=graph-rest-1.0). You can verify which properties the metadata exposes at `https://graph.microsoft.com/v1.0/$metadata`.

[](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#methods)
Methods
-------

Expand table

| Method | Return Type | Description |
| --- | --- | --- |
| [Create](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0) | [openTypeExtension](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0)(in an existing resource instance), or a new [todoTask](https://learn.microsoft.com/en-us/graph/api/resources/todotask?view=graph-rest-1.0), [todoTaskList](https://learn.microsoft.com/en-us/graph/api/resources/todotasklist?view=graph-rest-1.0)[contact](https://learn.microsoft.com/en-us/graph/api/resources/contact?view=graph-rest-1.0), [event](https://learn.microsoft.com/en-us/graph/api/resources/event?view=graph-rest-1.0), [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0), [post](https://learn.microsoft.com/en-us/graph/api/resources/post?view=graph-rest-1.0), [todoTask](https://learn.microsoft.com/en-us/graph/api/resources/todotask?view=graph-rest-1.0), or [todoTaskList](https://learn.microsoft.com/en-us/graph/api/resources/todotasklist?view=graph-rest-1.0) that contains an openTypeExtension object. | Create an openTypeExtension object in an existing or new resource instance. |
| [Get](https://learn.microsoft.com/en-us/graph/api/opentypeextension-get?view=graph-rest-1.0) | [openTypeExtension](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0) | Read properties and relationships of openTypeExtension object. |
| [Update](https://learn.microsoft.com/en-us/graph/api/opentypeextension-update?view=graph-rest-1.0) | [openTypeExtension](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0) | Update openTypeExtension object. |
| [Delete](https://learn.microsoft.com/en-us/graph/api/opentypeextension-delete?view=graph-rest-1.0) | None | Delete openTypeExtension object. |

[](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#properties)
Properties
----------

Expand table

| Property | Type | Description |
| --- | --- | --- |
| extensionName | String | A unique text identifier for an open type data extension. Optional. |
| id | String | A fully qualified identifier that concatenates the extension type with the **extensionName**. Read-only. The **id** must be defined during the _Create_ operation via one of the following ways: * Explicitly define the **id** property in the request body. * Define an **extensionName** property in the request body, and Microsoft Graph automatically assigns the same value to the **id** property. * In subsequent updates, you can change the **extensionName** property value to one that's different from the **id** value. * In subsequent updates, specifying only the **id** property in the request body automatically deletes the **extensionName** property from the open extension. |

[](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#relationships)
Relationships
-------------

None

[](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#json-representation)
JSON representation
-------------------

The following JSON representation shows the resource type.

```json
{
  "extensionName": "string",
  "id": "String (identifier)"
}
```

[](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#related-content)
Related content
---------------

*   [Add custom properties to resources using extensions](https://learn.microsoft.com/en-us/graph/extensibility-overview)
*   [Add custom data to users using open extensions](https://learn.microsoft.com/en-us/graph/extensibility-open-users)

* * *

Feedback
--------

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

* * *

Additional resources
--------------------

* * *

*   Last updated on 07/08/2024

In this article
---------------

1.   [Methods](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#methods)
2.   [Properties](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#properties)
3.   [Relationships](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#relationships)
4.   [JSON representation](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#json-representation)
5.   [Related content](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#related-content)

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

Ask Learn
---------

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Fopentypeextension%3Fview%3Dgraph-rest-1.0)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0
---
Title: Create open extension - Microsoft Graph v1.0

URL Source: https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0

Published Time: Tue, 10 Mar 2026 23:08:20 GMT

Markdown Content:
Create open extension - Microsoft Graph v1.0 | Microsoft Learn
===============

[Skip to main content](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#main)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#)

Microsoft Build 2026
--------------------

June 2-3, 2026

Go deep on real code and real systems in San Francisco and online

[Learn more](https://aka.ms/MSBuild_FY26_BN_MSLearn_Hero)

Dismiss alert

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#)

![Image 1](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0)

![Image 2](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#)

![Image 3](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0)

![Image 4](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#)

[Microsoft Graph](https://learn.microsoft.com/en-us/graph/)
*   [Guides](https://learn.microsoft.com/en-us/graph/overview)
*   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
*   Resources
    *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
    *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
    *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
    *   [Community calls](https://aka.ms/M365DevCalls)
    *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
    *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
    *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
    *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
    *   [Support](https://developer.microsoft.com/en-us/graph/support)
    *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
    *   Developer program
        *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
        *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
        *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
        *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

*   More
    *   [Guides](https://learn.microsoft.com/en-us/graph/overview)
    *   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
    *   Resources
        *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
        *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
        *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
        *   [Community calls](https://aka.ms/M365DevCalls)
        *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
        *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
        *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
        *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
        *   [Support](https://developer.microsoft.com/en-us/graph/support)
        *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
        *   Developer program
            *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
            *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
            *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
            *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

[Download SDKs](https://learn.microsoft.com/graph/sdks/sdks-overview)[Open Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer)

Version Microsoft Graph REST API v1.0
*   [1.0](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0)
*   [beta](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-beta)

Search 

 Suggestions will filter as you type 

*   [Overview of Microsoft Graph](https://learn.microsoft.com/en-us/graph/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [What's new](https://learn.microsoft.com/en-us/graph/whats-new-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [API changelog](https://developer.microsoft.com/en-us/graph/changelog)
*   [Quick start](https://developer.microsoft.com/en-us/graph/quick-start)
*   [Authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference?view=graph-rest-1.0)
*   [Use the API](https://learn.microsoft.com/en-us/graph/use-the-api?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use SDKs](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use the toolkit](https://learn.microsoft.com/en-us/graph/toolkit/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Deploy with Bicep](https://learn.microsoft.com/en-us/graph/templates?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Known issues](https://developer.microsoft.com/graph/known-issues)
*   [Errors](https://learn.microsoft.com/en-us/graph/errors?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   API v1.0 reference
    *   [Overview](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0&preserve-view=true)
    *   Users
    *   Groups
    *   Applications
    *   Agents
    *   Backup storage
    *   Calendars
        *   [Overview](https://learn.microsoft.com/en-us/graph/api/resources/calendar-overview?view=graph-rest-1.0)
        *   Calendar
        *   Event
            *   [Event](https://learn.microsoft.com/en-us/graph/api/resources/event?view=graph-rest-1.0)
            *   [List](https://learn.microsoft.com/en-us/graph/api/user-list-events?view=graph-rest-1.0)
            *   [Create](https://learn.microsoft.com/en-us/graph/api/user-post-events?view=graph-rest-1.0)
            *   [Get](https://learn.microsoft.com/en-us/graph/api/event-get?view=graph-rest-1.0)
            *   [Update](https://learn.microsoft.com/en-us/graph/api/event-update?view=graph-rest-1.0)
            *   [Delete](https://learn.microsoft.com/en-us/graph/api/event-delete?view=graph-rest-1.0)
            *   [Permanently delete](https://learn.microsoft.com/en-us/graph/api/event-permanentdelete?view=graph-rest-1.0)
            *   [Get delta](https://learn.microsoft.com/en-us/graph/api/event-delta?view=graph-rest-1.0)
            *   [Forward event](https://learn.microsoft.com/en-us/graph/api/event-forward?view=graph-rest-1.0)
            *   [Cancel event](https://learn.microsoft.com/en-us/graph/api/event-cancel?view=graph-rest-1.0)
            *   [Accept event](https://learn.microsoft.com/en-us/graph/api/event-accept?view=graph-rest-1.0)
            *   [Tentatively accept](https://learn.microsoft.com/en-us/graph/api/event-tentativelyaccept?view=graph-rest-1.0)
            *   [Decline event](https://learn.microsoft.com/en-us/graph/api/event-decline?view=graph-rest-1.0)
            *   [Dismiss reminder](https://learn.microsoft.com/en-us/graph/api/event-dismissreminder?view=graph-rest-1.0)
            *   [Snooze reminder](https://learn.microsoft.com/en-us/graph/api/event-snoozereminder?view=graph-rest-1.0)
            *   [List event instances](https://learn.microsoft.com/en-us/graph/api/event-list-instances?view=graph-rest-1.0)
            *   Attachments
            *   Open extensions
                *   [Create open extension](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0)
                *   [Get open extension](https://learn.microsoft.com/en-us/graph/api/opentypeextension-get?view=graph-rest-1.0)

            *   Extended properties

        *   Event message
        *   Attachment
        *   File attachment
        *   Item attachment
        *   Reference attachment
        *   Calendar group
        *   Calendar permission
        *   Outlook category
        *   Extended properties
        *   Places
        *   Work hours and locations

    *   Change notifications
    *   Compliance
    *   Cross-device experiences
    *   Customer booking
    *   Device and app management
    *   Education
    *   Employee experience
    *   Extensions
    *   External data connections
    *   Files
    *   Identity and access
    *   Mail
    *   Notes
    *   People and workplace intelligence
    *   Personal contacts
    *   Reports
    *   Partner billing reports
    *   Search
    *   Security
    *   Sites and lists
    *   Tasks and plans
    *   Teamwork and communications
    *   To-do tasks
    *   Workbooks and charts

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

Ask Learn Ask Learn Focus mode

Table of contents[Read in English](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0&tabs=http)Add to Collections Add to plan[Edit](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/v1.0/api/opentypeextension-post-opentypeextension.md)

* * *

#### Share via

[Facebook](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fopentypeextension-post-opentypeextension%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dfacebook)[x.com](https://twitter.com/intent/tweet?original_referer=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fopentypeextension-post-opentypeextension%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dtwitter&tw_p=tweetbutton&url=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fopentypeextension-post-opentypeextension%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dtwitter)[LinkedIn](https://www.linkedin.com/feed/?shareActive=true&text=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fopentypeextension-post-opentypeextension%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dlinkedin)[Email](mailto:?subject=%5BShared%20Article%5D%20Create%20open%20extension%20-%20Microsoft%20Graph%20v1.0%20%7C%20Microsoft%20Learn&body=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fopentypeextension-post-opentypeextension%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Demail)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#) or [changing directories](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0).

Create open extension
=====================

Feedback

 Summarize this article for me 

In this article
---------------

1.   [Permissions](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#permissions)
2.   [HTTP request](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#http-request)
3.   [Path parameters](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#path-parameters)
4.   [Request headers](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#request-headers)
5.   [Request body](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#request-body)
6.   [Response](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#response)
7.   [Examples](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#examples)

Show 3 more

Namespace: microsoft.graph

Create an open extension ([openTypeExtension](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0) object) and add custom properties in a new or existing instance of a resource. You can [create an open extension](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension) in a resource instance and store custom data to it all in the same operation, except for specific resources.

The table in the [Permissions](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#permissions) section lists the resources that support open extensions.

> **Note:** If you're creating open extensions on Outlook resources, see **Outlook-specific considerations** in [openTypeExtension resource type](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0#outlook-specific-considerations).

This API is available in the following [national cloud deployments](https://learn.microsoft.com/en-us/graph/deployments).

Expand table

| Global service | US Government L4 | US Government L5 (DOD) | China operated by 21Vianet |
| --- | --- | --- | --- |
| ✅ | ✅ | ✅ | ❌ |

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#permissions)
Permissions
-----------

Depending on the resource you're creating, the extension and the permission type (delegated or application) requested, the permission specified in the following table is the least privileged required to call this API. To learn more, including [taking caution](https://learn.microsoft.com/en-us/graph/auth/auth-concepts#best-practices-for-requesting-permissions) before choosing more privileged permissions, search for the following permissions in [Permissions](https://learn.microsoft.com/en-us/graph/permissions-reference).

Expand table

| Supported resource | Delegated (work or school account) | Delegated (personal Microsoft account) | Application |
| --- | --- | --- | --- |
| [device](https://learn.microsoft.com/en-us/graph/api/resources/device?view=graph-rest-1.0) | Directory.AccessAsUser.All | Not supported | Device.ReadWrite.All |
| [event](https://learn.microsoft.com/en-us/graph/api/resources/event?view=graph-rest-1.0) | Calendars.ReadWrite | Calendars.ReadWrite | Calendars.ReadWrite |
| [group](https://learn.microsoft.com/en-us/graph/api/resources/group?view=graph-rest-1.0) | Group.ReadWrite.All | Not supported | Group.ReadWrite.All |
| [group event](https://learn.microsoft.com/en-us/graph/api/resources/event?view=graph-rest-1.0) | Group.ReadWrite.All | Not supported | Not supported |
| [group post](https://learn.microsoft.com/en-us/graph/api/resources/post?view=graph-rest-1.0) | Group.ReadWrite.All | Not supported | Group.ReadWrite.All |
| [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0) | Mail.ReadWrite | Mail.ReadWrite | Mail.ReadWrite |
| [organization](https://learn.microsoft.com/en-us/graph/api/resources/organization?view=graph-rest-1.0) | Organization.ReadWrite.All | Not supported | Organization.ReadWrite.All |
| [personal contact](https://learn.microsoft.com/en-us/graph/api/resources/contact?view=graph-rest-1.0) | Contacts.ReadWrite | Contacts.ReadWrite | Contacts.ReadWrite |
| [todoTask](https://learn.microsoft.com/en-us/graph/api/resources/todotask?view=graph-rest-1.0) | Tasks.ReadWrite | Tasks.ReadWrite | Tasks.ReadWrite.All |
| [todoTaskList](https://learn.microsoft.com/en-us/graph/api/resources/todotasklist?view=graph-rest-1.0) | Tasks.ReadWrite | Tasks.ReadWrite | Tasks.ReadWrite.All |
| [user](https://learn.microsoft.com/en-us/graph/api/resources/user?view=graph-rest-1.0) | User.ReadWrite | Not supported | User.ReadWrite.All |

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#http-request)
HTTP request
------------

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#create-an-extension-in-a-new-resource-instance)
### Create an extension in a new resource instance

Use the same REST request that you use to create the instance.

 HTTP 

Copy

```http
POST /users/{id|userPrincipalName}/events
POST /users/{id|userPrincipalName}/messages
POST /groups/{id}/events
POST /groups/{id}/threads/{id}/posts/{id}/reply
POST /users/{id|userPrincipalName}/contacts
POST /users/{id|userPrincipalName}/todo/lists/{id}/tasks
POST /users/{id|userPrincipalName}/todo/lists
```

> **Note:** This syntax shows some common ways to create the supported resource instances. All other POST syntaxes that allows you to create these resource instances supports creating open extensions in them in a similar way.

See the [Request body](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#request-body) section about including the properties of the new resource instance _and the extension_ in the request body.

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#create-an-extension-in-an-existing-resource-instance)
### Create an extension in an existing resource instance

Identify the resource instance in the request and do a `POST` to the **extensions** navigation property.

 HTTP 

Copy

```http
POST /devices/{id}/extensions
POST /users/{id|userPrincipalName}/events/{id}/extensions
POST /groups/{id}/extensions
POST /groups/{id}/events/{id}/extensions
POST /groups/{id}/threads/{id}/posts/{id}/extensions
POST /users/{id|userPrincipalName}/messages/{id}/extensions
POST /organization/{id}/extensions
POST /users/{id|userPrincipalName}/contacts/{id}/extensions
POST /users/{id|userPrincipalName}/extensions
POST /users/{id|userPrincipalName}/todo/lists/{id}/tasks/{id}/extensions
POST /users/{id|userPrincipalName}/todo/lists/{id}/extensions
```

> **Note:** This syntax shows some common ways to identify a resource instance, in order to create an extension in it. All other syntaxes that allows you to identify these resource instances supports creating open extensions in them in a similar way.

See the [Request body](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#request-body) section about including _the extension_ in the request body.

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#path-parameters)
Path parameters
---------------

Expand table

| Parameter | Type | Description |
| --- | --- | --- |
| id | string | A unique identifier for an object in the corresponding collection. Required. |

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#request-headers)
Request headers
---------------

Expand table

| Name | Value |
| --- | --- |
| Authorization | Bearer {token}. Required. Learn more about [authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/auth-concepts). |
| Content-Type | application/json |

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#request-body)
Request body
------------

Provide a JSON body of an [openTypeExtension](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0), with the following required name-value pairs, and any other custom data. The data in the JSON payload can be primitive types, or arrays of primitive types.

Expand table

| Name | Value |
| --- | --- |
| @odata.type | microsoft.graph.openTypeExtension |
| extensionName | %unique_string% |

When creating an extension in a _new_ resource instance, in addition to the new **openTypeExtension** object, provide a JSON representation of the relevant properties to create such a resource instance.

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#response)
Response
--------

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#response-code)
### Response code

Depending on the operation, the response code can be `201 Created` or `202 Accepted`.

When you create an extension using the same operation that you use to create a resource instance, the operation returns the same response code that it returns when you use the operation to create the resource instance without the extension. Refer to the corresponding articles for creating the instance, as listed [above](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#create-an-extension-in-a-new-resource-instance).

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#response-body)
### Response body

Expand table

| Scenario | Resource | Response body |
| --- | --- | --- |
| Creating an extension while explicitly creating a _new_ resource instance | [contact](https://learn.microsoft.com/en-us/graph/api/resources/contact?view=graph-rest-1.0), [event](https://learn.microsoft.com/en-us/graph/api/resources/event?view=graph-rest-1.0), [message](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0) | Includes the new instance expanded with the [openTypeExtension](https://learn.microsoft.com/en-us/graph/api/resources/opentypeextension?view=graph-rest-1.0) object. |
| Creating an extension while implicitly creating a resource instance | [post](https://learn.microsoft.com/en-us/graph/api/resources/post?view=graph-rest-1.0) | The response includes only a response code but not a response body. |
| Creating an extension in an _existing_ resource instance | All supported resources | Includes the **openTypeExtension** object. |

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#examples)
Examples
--------

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#example-1-create-a-message-and-extension-in-the-same-call)
### Example 1: Create a message and extension in the same call

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#request)
#### Request

The following example creates a message and an extension in the same call. The request body includes the following:

*   The **subject**, **body**, and **toRecipients** properties typical of a new message.

*   And for the extension:

    *   The type `microsoft.graph.openTypeExtension`.
    *   The extension name "Com.Contoso.Referral".
    *   Additional data to be stored as three custom properties in the JSON payload: `companyName`, `expirationDate`, and `dealValue`.

*   [HTTP](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_1_http)
*   [C#](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_1_csharp)
*   [Go](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_1_go)
*   [Java](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_1_java)
*   [JavaScript](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_1_javascript)
*   [PHP](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_1_php)
*   [PowerShell](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_1_powershell)
*   [Python](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_1_python)

 HTTP 

Copy

```http
POST https://graph.microsoft.com/v1.0/me/messages

{
  "subject": "Annual review",
  "body": {
    "contentType": "HTML",
    "content": "You should be proud!"
  },
  "toRecipients": [
    {
      "emailAddress": {
        "address": "rufus@contoso.com"
      }
    }
  ],
  "extensions": [
    {
      "@odata.type": "microsoft.graph.openTypeExtension",
      "extensionName": "Com.Contoso.Referral",
      "companyName": "Wingtip Toys",
      "expirationDate": "2015-12-30T11:00:00.000Z",
      "dealValue": 10000
    }
  ]
}
```

 C# 

Copy

```csharp
// Code snippets are only available for the latest version. Current version is 5.x

// Dependencies
using Microsoft.Graph.Models;

var requestBody = new Message
{
	Subject = "Annual review",
	Body = new ItemBody
	{
		ContentType = BodyType.Html,
		Content = "You should be proud!",
	},
	ToRecipients = new List<Recipient>
	{
		new Recipient
		{
			EmailAddress = new EmailAddress
			{
				Address = "rufus@contoso.com",
			},
		},
	},
	Extensions = new List<Extension>
	{
		new OpenTypeExtension
		{
			OdataType = "microsoft.graph.openTypeExtension",
			ExtensionName = "Com.Contoso.Referral",
			AdditionalData = new Dictionary<string, object>
			{
				{
					"companyName" , "Wingtip Toys"
				},
				{
					"expirationDate" , "2015-12-30T11:00:00.000Z"
				},
				{
					"dealValue" , 10000
				},
			},
		},
	},
};

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=csharp
var result = await graphClient.Me.Messages.PostAsync(requestBody);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Go 

Copy

```go
// Code snippets are only available for the latest major version. Current major version is $v1.*

// Dependencies
import (
	  "context"
	  msgraphsdk "github.com/microsoftgraph/msgraph-sdk-go"
	  graphmodels "github.com/microsoftgraph/msgraph-sdk-go/models"
	  //other-imports
)

requestBody := graphmodels.NewMessage()
subject := "Annual review"
requestBody.SetSubject(&subject) 
body := graphmodels.NewItemBody()
contentType := graphmodels.HTML_BODYTYPE 
body.SetContentType(&contentType) 
content := "You should be proud!"
body.SetContent(&content) 
requestBody.SetBody(body)

recipient := graphmodels.NewRecipient()
emailAddress := graphmodels.NewEmailAddress()
address := "rufus@contoso.com"
emailAddress.SetAddress(&address) 
recipient.SetEmailAddress(emailAddress)

toRecipients := []graphmodels.Recipientable {
	recipient,
}
requestBody.SetToRecipients(toRecipients)

extension := graphmodels.NewOpenTypeExtension()
extensionName := "Com.Contoso.Referral"
extension.SetExtensionName(&extensionName) 
additionalData := map[string]interface{}{
	"companyName" : "Wingtip Toys", 
	"expirationDate" : "2015-12-30T11:00:00.000Z", 
	"dealValue" : int32(10000) , 
}
extension.SetAdditionalData(additionalData)

extensions := []graphmodels.Extensionable {
	extension,
}
requestBody.SetExtensions(extensions)

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=go
messages, err := graphClient.Me().Messages().Post(context.Background(), requestBody, nil)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Java 

Copy

```java
// Code snippets are only available for the latest version. Current version is 6.x

GraphServiceClient graphClient = new GraphServiceClient(requestAdapter);

Message message = new Message();
message.setSubject("Annual review");
ItemBody body = new ItemBody();
body.setContentType(BodyType.Html);
body.setContent("You should be proud!");
message.setBody(body);
LinkedList<Recipient> toRecipients = new LinkedList<Recipient>();
Recipient recipient = new Recipient();
EmailAddress emailAddress = new EmailAddress();
emailAddress.setAddress("rufus@contoso.com");
recipient.setEmailAddress(emailAddress);
toRecipients.add(recipient);
message.setToRecipients(toRecipients);
LinkedList<Extension> extensions = new LinkedList<Extension>();
OpenTypeExtension extension = new OpenTypeExtension();
extension.setOdataType("microsoft.graph.openTypeExtension");
extension.setExtensionName("Com.Contoso.Referral");
HashMap<String, Object> additionalData = new HashMap<String, Object>();
additionalData.put("companyName", "Wingtip Toys");
additionalData.put("expirationDate", "2015-12-30T11:00:00.000Z");
additionalData.put("dealValue", 10000);
extension.setAdditionalData(additionalData);
extensions.add(extension);
message.setExtensions(extensions);
Message result = graphClient.me().messages().post(message);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 JavaScript 

Copy

```javascript
const options = {
	authProvider,
};

const client = Client.init(options);

const message = {
  subject: 'Annual review',
  body: {
    contentType: 'HTML',
    content: 'You should be proud!'
  },
  toRecipients: [
    {
      emailAddress: {
        address: 'rufus@contoso.com'
      }
    }
  ],
  extensions: [
    {
      '@odata.type': 'microsoft.graph.openTypeExtension',
      extensionName: 'Com.Contoso.Referral',
      companyName: 'Wingtip Toys',
      expirationDate: '2015-12-30T11:00:00.000Z',
      dealValue: 10000
    }
  ]
};

await client.api('/me/messages')
	.post(message);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PHP 

Copy

```php
<?php
use Microsoft\Graph\GraphServiceClient;
use Microsoft\Graph\Generated\Models\Message;
use Microsoft\Graph\Generated\Models\ItemBody;
use Microsoft\Graph\Generated\Models\BodyType;
use Microsoft\Graph\Generated\Models\Recipient;
use Microsoft\Graph\Generated\Models\EmailAddress;
use Microsoft\Graph\Generated\Models\Extension;
use Microsoft\Graph\Generated\Models\OpenTypeExtension;

$graphServiceClient = new GraphServiceClient($tokenRequestContext, $scopes);

$requestBody = new Message();
$requestBody->setSubject('Annual review');
$body = new ItemBody();
$body->setContentType(new BodyType('hTML'));
$body->setContent('You should be proud!');
$requestBody->setBody($body);
$toRecipientsRecipient1 = new Recipient();
$toRecipientsRecipient1EmailAddress = new EmailAddress();
$toRecipientsRecipient1EmailAddress->setAddress('rufus@contoso.com');
$toRecipientsRecipient1->setEmailAddress($toRecipientsRecipient1EmailAddress);
$toRecipientsArray []= $toRecipientsRecipient1;
$requestBody->setToRecipients($toRecipientsArray);

$extensionsExtension1 = new OpenTypeExtension();
$extensionsExtension1->setOdataType('microsoft.graph.openTypeExtension');
$extensionsExtension1->setExtensionName('Com.Contoso.Referral');
$additionalData = [
'companyName' => 'Wingtip Toys',
'expirationDate' => '2015-12-30T11:00:00.000Z',
'dealValue' => 10000,
];
$extensionsExtension1->setAdditionalData($additionalData);
$extensionsArray []= $extensionsExtension1;
$requestBody->setExtensions($extensionsArray);

$result = $graphServiceClient->me()->messages()->post($requestBody)->wait();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PowerShell 

Copy

```powershell
Import-Module Microsoft.Graph.Mail

$params = @{
	subject = "Annual review"
	body = @{
		contentType = "HTML"
		content = "You should be proud!"
	}
	toRecipients = @(
		@{
			emailAddress = @{
				address = "rufus@contoso.com"
			}
		}
	)
	extensions = @(
		@{
			"@odata.type" = "microsoft.graph.openTypeExtension"
			extensionName = "Com.Contoso.Referral"
			companyName = "Wingtip Toys"
			expirationDate = "2015-12-30T11:00:00.000Z"
			dealValue = 
		}
	)
}

# A UPN can also be used as -UserId.
New-MgUserMessage -UserId $userId -BodyParameter $params
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Python 

Copy

```python
# Code snippets are only available for the latest version. Current version is 1.x
from msgraph import GraphServiceClient
from msgraph.generated.models.message import Message
from msgraph.generated.models.item_body import ItemBody
from msgraph.generated.models.body_type import BodyType
from msgraph.generated.models.recipient import Recipient
from msgraph.generated.models.email_address import EmailAddress
from msgraph.generated.models.extension import Extension
from msgraph.generated.models.open_type_extension import OpenTypeExtension
# To initialize your graph_client, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=python
request_body = Message(
	subject = "Annual review",
	body = ItemBody(
		content_type = BodyType.Html,
		content = "You should be proud!",
	),
	to_recipients = [
		Recipient(
			email_address = EmailAddress(
				address = "rufus@contoso.com",
			),
		),
	],
	extensions = [
		OpenTypeExtension(
			odata_type = "microsoft.graph.openTypeExtension",
			extension_name = "Com.Contoso.Referral",
			additional_data = {
					"company_name" : "Wingtip Toys",
					"expiration_date" : "2015-12-30T11:00:00.000Z",
					"deal_value" : 10000,
			}
		),
	],
)

result = await graph_client.me.messages.post(request_body)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#response-1)
#### Response

The following example shows the response for the first example. The response body includes properties of the new message, and the following for the new extension:

*   The **id** property with the fully qualified name of `microsoft.graph.openTypeExtension.Com.Contoso.Referral`.
*   The default property **extensionName** specified in the request.
*   The custom data specified in the request stored as three custom properties.

> **Note:** The response object shown here might be shortened for readability.

 HTTP 

Copy

```http
HTTP/1.1 201 Created
Content-type: application/json

{
  "@odata.context": "https://graph.microsoft.com/v1.0/$metadata#Me/messages/$entity",
  "@odata.id": "https://graph.microsoft.com/v1.0/users('ddfc984d-b826-40d7-b48b-57002df800e5@1717f226-49d1-4d0c-9d74-709fad664b77')/messages
('AAMkAGEbs88AAB84uLuAAA=')",
  "@odata.etag": "W/\"CQAAABYAAACY4MQpaFz9SbqUDe4+bs88AAB88LOj\"",
  "id": "AAMkAGEbs88AAB84uLuAAA=",
  "createdDateTime": "2015-10-30T03:03:43Z",
  "lastModifiedDateTime": "2015-10-30T03:03:43Z",
  "changeKey": "CQAAABYAAACY4MQpaFz9SbqUDe4+bs88AAB88LOj",
  "categories": [ ],
  "receivedDateTime": "2015-10-30T03:03:43Z",
  "sentDateTime": "2015-10-30T03:03:43Z",
  "hasAttachments": false,
  "subject": "Annual review",
  "body": {
    "contentType": "HTML",
    "content": "<html>\r\n<head>\r\n<meta http-equiv=\"Content-Type\" content=\"text/html; charset=utf-8\">\r
\n<meta content=\"text/html; charset=us-ascii\">\r\n</head>\r\n<body>\r\nYou should be proud!\r\n</body>\r
\n</html>\r\n"
  },
  "bodyPreview": "You should be proud!",
  "importance": "Normal",
  "parentFolderId": "AQMkAGEwAAAIBDwAAAA==",
  "sender": null,
  "from": null,
  "toRecipients": [
    {
      "emailAddress": {
        "address": "rufus@contoso.com",
        "name": "John Doe"
      }
    }
  ],
  "ccRecipients": [ ],
  "bccRecipients": [ ],
  "replyTo": [ ],
  "conversationId": "AAQkAGEFGugh3SVdMzzc=",
  "isDeliveryReceiptRequested": false,
  "isReadReceiptRequested": false,
  "isRead": true,
  "isDraft": true,
  "webLink": "https://outlook.office.com/owa/?
ItemID=AAMkAGEbs88AAB84uLuAAA%3D&exvsurl=1&viewmodel=ReadMessageItem",
  "inferenceClassification": "Focused",
  "extensions": [
    {
      "@odata.type": "#microsoft.graph.openTypeExtension",
      "@odata.id": "https://graph.microsoft.com/v1.0/users('ddfc984d-b826-40d7-b48b-57002df800e5@1717f226-49d1-4d0c-9d74-709fad664b77')/messages
('AAMkAGEbs88AAB84uLuAAA=')/extensions('microsoft.graph.openTypeExtension.Com.Contoso.Referral')",
      "id": "microsoft.graph.openTypeExtension.Com.Contoso.Referral",
      "extensionName": "Com.Contoso.Referral",
      "companyName": "Wingtip Toys",
      "expirationDate": "2015-12-30T11:00:00.000Z",
      "dealValue": 10000
    }
  ]
}
```

* * *

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#example-2-create-an-extension-in-the-specified-message)
### Example 2: Create an extension in the specified message

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#request-1)
#### Request

The following example creates an extension in the specified message. The request body includes the following for the extension:

*   The type `microsoft.graph.openTypeExtension`.
*   The extension name "Com.Contoso.Referral".
*   Additional data to be stored as three custom properties in the JSON payload: `companyName`, `dealValue`, and `expirationDate`.

*   [HTTP](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_2_http)
*   [C#](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_2_csharp)
*   [Go](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_2_go)
*   [Java](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_2_java)
*   [JavaScript](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_2_javascript)
*   [PHP](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_2_php)
*   [PowerShell](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_2_powershell)
*   [Python](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_2_python)

 HTTP 

Copy

```http
POST https://graph.microsoft.com/v1.0/me/messages/AAMkAGE1M2IyNGNmLTI5MTktNDUyZi1iOTVl===/extensions

{
  "@odata.type" : "microsoft.graph.openTypeExtension",
  "extensionName" : "Com.Contoso.Referral",
  "companyName" : "Wingtip Toys",
  "dealValue" : 500050,
  "expirationDate" : "2015-12-03T10:00:00.000Z"
}
```

 C# 

Copy

```csharp
// Code snippets are only available for the latest version. Current version is 5.x

// Dependencies
using Microsoft.Graph.Models;

var requestBody = new OpenTypeExtension
{
	OdataType = "microsoft.graph.openTypeExtension",
	ExtensionName = "Com.Contoso.Referral",
	AdditionalData = new Dictionary<string, object>
	{
		{
			"companyName" , "Wingtip Toys"
		},
		{
			"dealValue" , 500050
		},
		{
			"expirationDate" , "2015-12-03T10:00:00.000Z"
		},
	},
};

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=csharp
var result = await graphClient.Me.Messages["{message-id}"].Extensions.PostAsync(requestBody);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Go 

Copy

```go
// Code snippets are only available for the latest major version. Current major version is $v1.*

// Dependencies
import (
	  "context"
	  msgraphsdk "github.com/microsoftgraph/msgraph-sdk-go"
	  graphmodels "github.com/microsoftgraph/msgraph-sdk-go/models"
	  //other-imports
)

requestBody := graphmodels.NewExtension()
extensionName := "Com.Contoso.Referral"
requestBody.SetExtensionName(&extensionName) 
additionalData := map[string]interface{}{
	"companyName" : "Wingtip Toys", 
	"dealValue" : int32(500050) , 
	"expirationDate" : "2015-12-03T10:00:00.000Z", 
}
requestBody.SetAdditionalData(additionalData)

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=go
extensions, err := graphClient.Me().Messages().ByMessageId("message-id").Extensions().Post(context.Background(), requestBody, nil)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Java 

Copy

```java
// Code snippets are only available for the latest version. Current version is 6.x

GraphServiceClient graphClient = new GraphServiceClient(requestAdapter);

OpenTypeExtension extension = new OpenTypeExtension();
extension.setOdataType("microsoft.graph.openTypeExtension");
extension.setExtensionName("Com.Contoso.Referral");
HashMap<String, Object> additionalData = new HashMap<String, Object>();
additionalData.put("companyName", "Wingtip Toys");
additionalData.put("dealValue", 500050);
additionalData.put("expirationDate", "2015-12-03T10:00:00.000Z");
extension.setAdditionalData(additionalData);
Extension result = graphClient.me().messages().byMessageId("{message-id}").extensions().post(extension);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 JavaScript 

Copy

```javascript
const options = {
	authProvider,
};

const client = Client.init(options);

const extension = {
  '@odata.type': 'microsoft.graph.openTypeExtension',
  extensionName: 'Com.Contoso.Referral',
  companyName: 'Wingtip Toys',
  dealValue: 500050,
  expirationDate: '2015-12-03T10:00:00.000Z'
};

await client.api('/me/messages/AAMkAGE1M2IyNGNmLTI5MTktNDUyZi1iOTVl===/extensions')
	.post(extension);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PHP 

Copy

```php
<?php
use Microsoft\Graph\GraphServiceClient;
use Microsoft\Graph\Generated\Models\OpenTypeExtension;

$graphServiceClient = new GraphServiceClient($tokenRequestContext, $scopes);

$requestBody = new OpenTypeExtension();
$requestBody->setOdataType('microsoft.graph.openTypeExtension');
$requestBody->setExtensionName('Com.Contoso.Referral');
$additionalData = [
	'companyName' => 'Wingtip Toys',
	'dealValue' => 500050,
	'expirationDate' => '2015-12-03T10:00:00.000Z',
];
$requestBody->setAdditionalData($additionalData);

$result = $graphServiceClient->me()->messages()->byMessageId('message-id')->extensions()->post($requestBody)->wait();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PowerShell 

Copy

```powershell
Import-Module Microsoft.Graph.Mail

$params = @{
	"@odata.type" = "microsoft.graph.openTypeExtension"
	extensionName = "Com.Contoso.Referral"
	companyName = "Wingtip Toys"
	dealValue = 
	expirationDate = "2015-12-03T10:00:00.000Z"
}

# A UPN can also be used as -UserId.
New-MgUserMessageExtension -UserId $userId -MessageId $messageId -BodyParameter $params
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Python 

Copy

```python
# Code snippets are only available for the latest version. Current version is 1.x
from msgraph import GraphServiceClient
from msgraph.generated.models.open_type_extension import OpenTypeExtension
# To initialize your graph_client, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=python
request_body = OpenTypeExtension(
	odata_type = "microsoft.graph.openTypeExtension",
	extension_name = "Com.Contoso.Referral",
	additional_data = {
			"company_name" : "Wingtip Toys",
			"deal_value" : 500050,
			"expiration_date" : "2015-12-03T10:00:00.000Z",
	}
)

result = await graph_client.me.messages.by_message_id('message-id').extensions.post(request_body)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#response-2)
#### Response

The following example shows the response for the second example. The response body includes the following for the new extension:

*   The default property **extensionName**.
*   The **id** property with the fully qualified name of `microsoft.graph.openTypeExtension.Com.Contoso.Referral`.
*   The custom data to be stored.

 HTTP 

Copy

```http
HTTP/1.1 201 Created
Content-type: application/json

{
    "@odata.context": "https://graph.microsoft.com/v1.0/$metadata#Me/messages('AAMkAGE1M2IyNGNmLTI5MTktNDUyZi1iOTVl===')/extensions/$entity",
    "@odata.type": "#microsoft.graph.openTypeExtension",
    "@odata.id": "https://graph.microsoft.com/v1.0/users('ddfc984d-b826-40d7-b48b-57002df85e00@1717f226-49d1-4d0c-9d74-709fad6677b4')/messages('AAMkAGE1M2IyNGNmLTI5MTktNDUyZi1iOTVl===')/extensions
('microsoft.graph.openTypeExtension.Com.Contoso.Referral')",
    "extensionName": "Com.Contoso.Referral",
    "id": "microsoft.graph.openTypeExtension.Com.Contoso.Referral",
    "companyName": "Wingtip Toys",
    "dealValue": 500050,
    "expirationDate": "2015-12-03T10:00:00.000Z"
}
```

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#example-3-create-an-extension-in-the-specified-group-event)
### Example 3: Create an extension in the specified group event

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#request-2)
#### Request

The following example creates an extension in the specified group event. The request body includes the following for the extension:

*   The type `microsoft.graph.openTypeExtension`.
*   The extension name "Com.Contoso.Deal".
*   Additional data to be stored as three custom properties in the JSON payload: `companyName`, `dealValue`, and `expirationDate`.

*   [HTTP](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_3_http)
*   [C#](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_3_csharp)
*   [Go](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_3_go)
*   [Java](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_3_java)
*   [JavaScript](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_3_javascript)
*   [PHP](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_3_php)
*   [PowerShell](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_3_powershell)
*   [Python](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_3_python)

 HTTP 

Copy

```http
POST https://graph.microsoft.com/v1.0/groups/f5480dfd-7d77-4d0b-ba2e-3391953cc74a/events/AAMkADVl17IsAAA=/extensions

{
  "@odata.type" : "microsoft.graph.openTypeExtension",
  "extensionName" : "Com.Contoso.Deal",
  "companyName" : "Alpine Skis",
  "dealValue" : 1010100,
  "expirationDate" : "2015-07-03T13:04:00.000Z"
}
```

 C# 

Copy

```csharp
// Code snippets are only available for the latest version. Current version is 5.x

// Dependencies
using Microsoft.Graph.Models;

var requestBody = new OpenTypeExtension
{
	OdataType = "microsoft.graph.openTypeExtension",
	ExtensionName = "Com.Contoso.Deal",
	AdditionalData = new Dictionary<string, object>
	{
		{
			"companyName" , "Alpine Skis"
		},
		{
			"dealValue" , 1010100
		},
		{
			"expirationDate" , "2015-07-03T13:04:00.000Z"
		},
	},
};

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=csharp
var result = await graphClient.Groups["{group-id}"].Events["{event-id}"].Extensions.PostAsync(requestBody);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Go 

Copy

```go
// Code snippets are only available for the latest major version. Current major version is $v1.*

// Dependencies
import (
	  "context"
	  msgraphsdk "github.com/microsoftgraph/msgraph-sdk-go"
	  graphmodels "github.com/microsoftgraph/msgraph-sdk-go/models"
	  //other-imports
)

requestBody := graphmodels.NewExtension()
extensionName := "Com.Contoso.Deal"
requestBody.SetExtensionName(&extensionName) 
additionalData := map[string]interface{}{
	"companyName" : "Alpine Skis", 
	"dealValue" : int32(1010100) , 
	"expirationDate" : "2015-07-03T13:04:00.000Z", 
}
requestBody.SetAdditionalData(additionalData)

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=go
extensions, err := graphClient.Groups().ByGroupId("group-id").Events().ByEventId("event-id").Extensions().Post(context.Background(), requestBody, nil)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Java 

Copy

```java
// Code snippets are only available for the latest version. Current version is 6.x

GraphServiceClient graphClient = new GraphServiceClient(requestAdapter);

OpenTypeExtension extension = new OpenTypeExtension();
extension.setOdataType("microsoft.graph.openTypeExtension");
extension.setExtensionName("Com.Contoso.Deal");
HashMap<String, Object> additionalData = new HashMap<String, Object>();
additionalData.put("companyName", "Alpine Skis");
additionalData.put("dealValue", 1010100);
additionalData.put("expirationDate", "2015-07-03T13:04:00.000Z");
extension.setAdditionalData(additionalData);
Extension result = graphClient.groups().byGroupId("{group-id}").events().byEventId("{event-id}").extensions().post(extension);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 JavaScript 

Copy

```javascript
const options = {
	authProvider,
};

const client = Client.init(options);

const extension = {
  '@odata.type': 'microsoft.graph.openTypeExtension',
  extensionName: 'Com.Contoso.Deal',
  companyName: 'Alpine Skis',
  dealValue: 1010100,
  expirationDate: '2015-07-03T13:04:00.000Z'
};

await client.api('/groups/f5480dfd-7d77-4d0b-ba2e-3391953cc74a/events/AAMkADVl17IsAAA=/extensions')
	.post(extension);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PHP 

Copy

```php
<?php
use Microsoft\Graph\GraphServiceClient;
use Microsoft\Graph\Generated\Models\OpenTypeExtension;

$graphServiceClient = new GraphServiceClient($tokenRequestContext, $scopes);

$requestBody = new OpenTypeExtension();
$requestBody->setOdataType('microsoft.graph.openTypeExtension');
$requestBody->setExtensionName('Com.Contoso.Deal');
$additionalData = [
	'companyName' => 'Alpine Skis',
	'dealValue' => 1010100,
	'expirationDate' => '2015-07-03T13:04:00.000Z',
];
$requestBody->setAdditionalData($additionalData);

$result = $graphServiceClient->groups()->byGroupId('group-id')->events()->byEventId('event-id')->extensions()->post($requestBody)->wait();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PowerShell 

Copy

```powershell
Import-Module Microsoft.Graph.Calendar

$params = @{
	"@odata.type" = "microsoft.graph.openTypeExtension"
	extensionName = "Com.Contoso.Deal"
	companyName = "Alpine Skis"
	dealValue = 
	expirationDate = "2015-07-03T13:04:00.000Z"
}

New-MgGroupEventExtension -GroupId $groupId -EventId $eventId -BodyParameter $params
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Python 

Copy

```python
# Code snippets are only available for the latest version. Current version is 1.x
from msgraph import GraphServiceClient
from msgraph.generated.models.open_type_extension import OpenTypeExtension
# To initialize your graph_client, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=python
request_body = OpenTypeExtension(
	odata_type = "microsoft.graph.openTypeExtension",
	extension_name = "Com.Contoso.Deal",
	additional_data = {
			"company_name" : "Alpine Skis",
			"deal_value" : 1010100,
			"expiration_date" : "2015-07-03T13:04:00.000Z",
	}
)

result = await graph_client.groups.by_group_id('group-id').events.by_event_id('event-id').extensions.post(request_body)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#response-3)
#### Response

The following example shows the response.

 HTTP 

Copy

```http
HTTP/1.1 201 Created
Content-type: application/json

{
    "@odata.context": "https://graph.microsoft.com/v1.0/$metadata#groups('f5480dfd-7d77-4d0b-ba2e-3391953cc74a')/events('AAMkADVl7IsAAA%3D')/extensions/$entity",
    "@odata.type": "#microsoft.graph.openTypeExtension",
    "id": "microsoft.graph.openTypeExtension.Com.Contoso.Deal",
    "extensionName": "Com.Contoso.Deal",
    "companyName": "Alpine Skis",
    "dealValue": 1010100,
    "expirationDate": "2015-07-03T13:04:00Z"
}
```

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#example-4-create-an-extension-in-a-new-group-post)
### Example 4: Create an extension in a new group post

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#request-3)
#### Request

The following example creates an extension in a new group post, using the same **reply** action call to an existing group post. The **reply** action creates a new post, and a new extension embedded in the post. The request body includes a **post** property, which in turn contains the **body** of the new post, and the following data for the new extension:

*   The type `microsoft.graph.openTypeExtension`.
*   The extension name "Com.Contoso.HR".
*   Additional data to be stored as three custom properties in the JSON payload: `companyName`, `expirationDate`, and the array of strings `topPicks`.

*   [HTTP](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_4_http)
*   [C#](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_4_csharp)
*   [Go](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_4_go)
*   [Java](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_4_java)
*   [JavaScript](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_4_javascript)
*   [PHP](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_4_php)
*   [PowerShell](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_4_powershell)
*   [Python](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_4_python)

 HTTP 

Copy

```http
POST https://graph.microsoft.com/v1.0/groups/37df2ff0-0de0-4c33-8aee-75289364aef6/threads/AAQkADJizZJpEWwqDHsEpV_KA==/posts/AAMkADJiUg96QZUkA-ICwMubAAC1heiSAAA=/reply

{
  "post": {
    "body": {
      "contentType": "html",
      "content": "<html><body><div><div><div><div>When and where? </div></div></div></div></body></html>"
    },
  "extensions": [
    {
      "@odata.type": "microsoft.graph.openTypeExtension",
      "extensionName": "Com.Contoso.HR",
      "companyName": "Contoso",
      "expirationDate": "2015-07-03T13:04:00.000Z",
      "topPicks": [
        "Employees only",
        "Add spouse or guest",
        "Add family"
      ]
    }
  ]
  }
}
```

 C# 

Copy

```csharp
// Code snippets are only available for the latest version. Current version is 5.x

// Dependencies
using Microsoft.Graph.Groups.Item.Threads.Item.Posts.Item.Reply;
using Microsoft.Graph.Models;

var requestBody = new ReplyPostRequestBody
{
	Post = new Post
	{
		Body = new ItemBody
		{
			ContentType = BodyType.Html,
			Content = "<html><body><div><div><div><div>When and where? </div></div></div></div></body></html>",
		},
		Extensions = new List<Extension>
		{
			new OpenTypeExtension
			{
				OdataType = "microsoft.graph.openTypeExtension",
				ExtensionName = "Com.Contoso.HR",
				AdditionalData = new Dictionary<string, object>
				{
					{
						"companyName" , "Contoso"
					},
					{
						"expirationDate" , "2015-07-03T13:04:00.000Z"
					},
					{
						"topPicks" , new List<string>
						{
							"Employees only",
							"Add spouse or guest",
							"Add family",
						}
					},
				},
			},
		},
	},
};

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=csharp
await graphClient.Groups["{group-id}"].Threads["{conversationThread-id}"].Posts["{post-id}"].Reply.PostAsync(requestBody);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Go 

Copy

```go
// Code snippets are only available for the latest major version. Current major version is $v1.*

// Dependencies
import (
	  "context"
	  msgraphsdk "github.com/microsoftgraph/msgraph-sdk-go"
	  graphgroups "github.com/microsoftgraph/msgraph-sdk-go/groups"
	  graphmodels "github.com/microsoftgraph/msgraph-sdk-go/models"
	  //other-imports
)

requestBody := graphgroups.NewReplyPostRequestBody()
post := graphmodels.NewPost()
body := graphmodels.NewItemBody()
contentType := graphmodels.HTML_BODYTYPE 
body.SetContentType(&contentType) 
content := "<html><body><div><div><div><div>When and where? </div></div></div></div></body></html>"
body.SetContent(&content) 
post.SetBody(body)

extension := graphmodels.NewOpenTypeExtension()
extensionName := "Com.Contoso.HR"
extension.SetExtensionName(&extensionName) 
additionalData := map[string]interface{}{
	"companyName" : "Contoso", 
	"expirationDate" : "2015-07-03T13:04:00.000Z", 
	topPicks := []string {
		"Employees only",
		"Add spouse or guest",
		"Add family",
	}
}
extension.SetAdditionalData(additionalData)

extensions := []graphmodels.Extensionable {
	extension,
}
post.SetExtensions(extensions)
requestBody.SetPost(post)

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=go
graphClient.Groups().ByGroupId("group-id").Threads().ByConversationThreadId("conversationThread-id").Posts().ByPostId("post-id").Reply().Post(context.Background(), requestBody, nil)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Java 

Copy

```java
// Code snippets are only available for the latest version. Current version is 6.x

GraphServiceClient graphClient = new GraphServiceClient(requestAdapter);

com.microsoft.graph.groups.item.threads.item.posts.item.reply.ReplyPostRequestBody replyPostRequestBody = new com.microsoft.graph.groups.item.threads.item.posts.item.reply.ReplyPostRequestBody();
Post post = new Post();
ItemBody body = new ItemBody();
body.setContentType(BodyType.Html);
body.setContent("<html><body><div><div><div><div>When and where? </div></div></div></div></body></html>");
post.setBody(body);
LinkedList<Extension> extensions = new LinkedList<Extension>();
OpenTypeExtension extension = new OpenTypeExtension();
extension.setOdataType("microsoft.graph.openTypeExtension");
extension.setExtensionName("Com.Contoso.HR");
HashMap<String, Object> additionalData = new HashMap<String, Object>();
additionalData.put("companyName", "Contoso");
additionalData.put("expirationDate", "2015-07-03T13:04:00.000Z");
LinkedList<String> topPicks = new LinkedList<String>();
topPicks.add("Employees only");
topPicks.add("Add spouse or guest");
topPicks.add("Add family");
additionalData.put("topPicks", topPicks);
extension.setAdditionalData(additionalData);
extensions.add(extension);
post.setExtensions(extensions);
replyPostRequestBody.setPost(post);
graphClient.groups().byGroupId("{group-id}").threads().byConversationThreadId("{conversationThread-id}").posts().byPostId("{post-id}").reply().post(replyPostRequestBody);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 JavaScript 

Copy

```javascript
const options = {
	authProvider,
};

const client = Client.init(options);

const reply = {
  post: {
    body: {
      contentType: 'html',
      content: '<html><body><div><div><div><div>When and where? </div></div></div></div></body></html>'
    },
  extensions: [
    {
      '@odata.type': 'microsoft.graph.openTypeExtension',
      extensionName: 'Com.Contoso.HR',
      companyName: 'Contoso',
      expirationDate: '2015-07-03T13:04:00.000Z',
      topPicks: [
        'Employees only',
        'Add spouse or guest',
        'Add family'
      ]
    }
  ]
  }
};

await client.api('/groups/37df2ff0-0de0-4c33-8aee-75289364aef6/threads/AAQkADJizZJpEWwqDHsEpV_KA==/posts/AAMkADJiUg96QZUkA-ICwMubAAC1heiSAAA=/reply')
	.post(reply);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PHP 

Copy

```php
<?php
use Microsoft\Graph\GraphServiceClient;
use Microsoft\Graph\Generated\Groups\Item\Threads\Item\Posts\Item\Reply\ReplyPostRequestBody;
use Microsoft\Graph\Generated\Models\Post;
use Microsoft\Graph\Generated\Models\ItemBody;
use Microsoft\Graph\Generated\Models\BodyType;
use Microsoft\Graph\Generated\Models\Extension;
use Microsoft\Graph\Generated\Models\OpenTypeExtension;

$graphServiceClient = new GraphServiceClient($tokenRequestContext, $scopes);

$requestBody = new ReplyPostRequestBody();
$post = new Post();
$postBody = new ItemBody();
$postBody->setContentType(new BodyType('html'));
$postBody->setContent('<html><body><div><div><div><div>When and where? </div></div></div></div></body></html>');
$post->setBody($postBody);
$extensionsExtension1 = new OpenTypeExtension();
$extensionsExtension1->setOdataType('microsoft.graph.openTypeExtension');
$extensionsExtension1->setExtensionName('Com.Contoso.HR');
$additionalData = [
	'companyName' => 'Contoso',
	'expirationDate' => '2015-07-03T13:04:00.000Z',
	'topPicks' => [
'Employees only', 'Add spouse or guest', 'Add family', ],
];
$extensionsExtension1->setAdditionalData($additionalData);
$extensionsArray []= $extensionsExtension1;
$post->setExtensions($extensionsArray);

$requestBody->setPost($post);

$graphServiceClient->groups()->byGroupId('group-id')->threads()->byConversationThreadId('conversationThread-id')->posts()->byPostId('post-id')->reply()->post($requestBody)->wait();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PowerShell 

Copy

```powershell
Import-Module Microsoft.Graph.Groups

$params = @{
	post = @{
		body = @{
			contentType = "html"
			content = "<html><body><div><div><div><div>When and where? </div></div></div></div></body></html>"
		}
		extensions = @(
			@{
				"@odata.type" = "microsoft.graph.openTypeExtension"
				extensionName = "Com.Contoso.HR"
				companyName = "Contoso"
				expirationDate = "2015-07-03T13:04:00.000Z"
				topPicks = @(
				"Employees only"
			"Add spouse or guest"
		"Add family"
	)
}
)
}
}

Invoke-MgReplyGroupThreadPost -GroupId $groupId -ConversationThreadId $conversationThreadId -PostId $postId -BodyParameter $params
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Python 

Copy

```python
# Code snippets are only available for the latest version. Current version is 1.x
from msgraph import GraphServiceClient
from msgraph.generated.groups.item.threads.item.posts.item.reply.reply_post_request_body import ReplyPostRequestBody
from msgraph.generated.models.post import Post
from msgraph.generated.models.item_body import ItemBody
from msgraph.generated.models.body_type import BodyType
from msgraph.generated.models.extension import Extension
from msgraph.generated.models.open_type_extension import OpenTypeExtension
# To initialize your graph_client, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=python
request_body = ReplyPostRequestBody(
	post = Post(
		body = ItemBody(
			content_type = BodyType.Html,
			content = "<html><body><div><div><div><div>When and where? </div></div></div></div></body></html>",
		),
		extensions = [
			OpenTypeExtension(
				odata_type = "microsoft.graph.openTypeExtension",
				extension_name = "Com.Contoso.HR",
				additional_data = {
						"company_name" : "Contoso",
						"expiration_date" : "2015-07-03T13:04:00.000Z",
						"top_picks" : [
							"Employees only",
							"Add spouse or guest",
							"Add family",
						],
				}
			),
		],
	),
)

await graph_client.groups.by_group_id('group-id').threads.by_conversation_thread_id('conversationThread-id').posts.by_post_id('post-id').reply.post(request_body)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#response-4)
#### Response

The following example shows the response. Successfully creating an extension in a new group post results in only the HTTP 202 response code.

 HTTP 

Copy

```http
HTTP/1.1 202 Accepted
Content-type: text/plain
Content-Length: 0
```

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#example-5-create-an-extension-in-a-new-group-post-using-post-operation)
### Example 5: Create an extension in a new group post using POST operation

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#request-4)
#### Request

The following example creates an extension in a new group post using the same POST operation to create a conversation. The POST operation creates a new conversation, thread and post, and a new extension embedded in the post. The request body includes the **Topic** and **Threads** properties, and a child **post** object for the new conversation. The **post** object in turn contains the **body** of the new post, and the following data for the extension:

*   The type `microsoft.graph.openTypeExtension`.
*   The extension name "Com.Contoso.HR".
*   Additional data to be stored as three custom properties in the JSON payload: `companyName`, `expirationDate`, and the array of strings `topPicks`.

*   [HTTP](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_5_http)
*   [C#](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_5_csharp)
*   [Go](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_5_go)
*   [Java](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_5_java)
*   [JavaScript](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_5_javascript)
*   [PHP](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_5_php)
*   [PowerShell](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_5_powershell)
*   [Python](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#tabpanel_5_python)

 HTTP 

Copy

```http
POST https://graph.microsoft.com/v1.0/groups/37df2ff0-0de0-4c33-8aee-75289364aef6/conversations

{
  "Topic": "Does anyone have a second?",
  "Threads": [
    {
      "Posts": [
        {
          "Body": {
            "ContentType": "HTML",
            "Content": "This is urgent!"
          },
          "Extensions": [
            {
              "@odata.type": "microsoft.graph.openTypeExtension",
              "extensionName": "Com.Contoso.Benefits",
              "companyName": "Contoso",
              "expirationDate": "2016-08-03T11:00:00.000Z",
              "topPicks": [
                "Employees only",
                "Add spouse or guest",
                "Add family"
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

 C# 

Copy

```csharp
// Code snippets are only available for the latest version. Current version is 5.x

// Dependencies
using Microsoft.Graph.Models;

var requestBody = new Conversation
{
	Topic = "Does anyone have a second?",
	Threads = new List<ConversationThread>
	{
		new ConversationThread
		{
			Posts = new List<Post>
			{
				new Post
				{
					Body = new ItemBody
					{
						ContentType = BodyType.Html,
						Content = "This is urgent!",
					},
					Extensions = new List<Extension>
					{
						new OpenTypeExtension
						{
							OdataType = "microsoft.graph.openTypeExtension",
							ExtensionName = "Com.Contoso.Benefits",
							AdditionalData = new Dictionary<string, object>
							{
								{
									"companyName" , "Contoso"
								},
								{
									"expirationDate" , "2016-08-03T11:00:00.000Z"
								},
								{
									"topPicks" , new List<string>
									{
										"Employees only",
										"Add spouse or guest",
										"Add family",
									}
								},
							},
						},
					},
				},
			},
		},
	},
};

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=csharp
var result = await graphClient.Groups["{group-id}"].Conversations.PostAsync(requestBody);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Go 

Copy

```go
// Code snippets are only available for the latest major version. Current major version is $v1.*

// Dependencies
import (
	  "context"
	  msgraphsdk "github.com/microsoftgraph/msgraph-sdk-go"
	  graphmodels "github.com/microsoftgraph/msgraph-sdk-go/models"
	  //other-imports
)

requestBody := graphmodels.NewConversation()
topic := "Does anyone have a second?"
requestBody.SetTopic(&topic) 

conversationThread := graphmodels.NewConversationThread()

post := graphmodels.NewPost()
body := graphmodels.NewItemBody()
contentType := graphmodels.HTML_BODYTYPE 
body.SetContentType(&contentType) 
content := "This is urgent!"
body.SetContent(&content) 
post.SetBody(body)

extension := graphmodels.NewOpenTypeExtension()
extensionName := "Com.Contoso.Benefits"
extension.SetExtensionName(&extensionName) 
additionalData := map[string]interface{}{
	"companyName" : "Contoso", 
	"expirationDate" : "2016-08-03T11:00:00.000Z", 
	topPicks := []string {
		"Employees only",
		"Add spouse or guest",
		"Add family",
	}
}
extension.SetAdditionalData(additionalData)

extensions := []graphmodels.Extensionable {
	extension,
}
post.SetExtensions(extensions)

posts := []graphmodels.Postable {
	post,
}
conversationThread.SetPosts(posts)

threads := []graphmodels.ConversationThreadable {
	conversationThread,
}
requestBody.SetThreads(threads)

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=go
conversations, err := graphClient.Groups().ByGroupId("group-id").Conversations().Post(context.Background(), requestBody, nil)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Java 

Copy

```java
// Code snippets are only available for the latest version. Current version is 6.x

GraphServiceClient graphClient = new GraphServiceClient(requestAdapter);

Conversation conversation = new Conversation();
conversation.setTopic("Does anyone have a second?");
LinkedList<ConversationThread> threads = new LinkedList<ConversationThread>();
ConversationThread conversationThread = new ConversationThread();
LinkedList<Post> posts = new LinkedList<Post>();
Post post = new Post();
ItemBody body = new ItemBody();
body.setContentType(BodyType.Html);
body.setContent("This is urgent!");
post.setBody(body);
LinkedList<Extension> extensions = new LinkedList<Extension>();
OpenTypeExtension extension = new OpenTypeExtension();
extension.setOdataType("microsoft.graph.openTypeExtension");
extension.setExtensionName("Com.Contoso.Benefits");
HashMap<String, Object> additionalData = new HashMap<String, Object>();
additionalData.put("companyName", "Contoso");
additionalData.put("expirationDate", "2016-08-03T11:00:00.000Z");
LinkedList<String> topPicks = new LinkedList<String>();
topPicks.add("Employees only");
topPicks.add("Add spouse or guest");
topPicks.add("Add family");
additionalData.put("topPicks", topPicks);
extension.setAdditionalData(additionalData);
extensions.add(extension);
post.setExtensions(extensions);
posts.add(post);
conversationThread.setPosts(posts);
threads.add(conversationThread);
conversation.setThreads(threads);
Conversation result = graphClient.groups().byGroupId("{group-id}").conversations().post(conversation);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 JavaScript 

Copy

```javascript
const options = {
	authProvider,
};

const client = Client.init(options);

const conversation = {
  Topic: 'Does anyone have a second?',
  Threads: [
    {
      Posts: [
        {
          Body: {
            ContentType: 'HTML',
            Content: 'This is urgent!'
          },
          Extensions: [
            {
              '@odata.type': 'microsoft.graph.openTypeExtension',
              extensionName: 'Com.Contoso.Benefits',
              companyName: 'Contoso',
              expirationDate: '2016-08-03T11:00:00.000Z',
              topPicks: [
                'Employees only',
                'Add spouse or guest',
                'Add family'
              ]
            }
          ]
        }
      ]
    }
  ]
};

await client.api('/groups/37df2ff0-0de0-4c33-8aee-75289364aef6/conversations')
	.post(conversation);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PHP 

Copy

```php
<?php
use Microsoft\Graph\GraphServiceClient;
use Microsoft\Graph\Generated\Models\Conversation;
use Microsoft\Graph\Generated\Models\ConversationThread;
use Microsoft\Graph\Generated\Models\Post;
use Microsoft\Graph\Generated\Models\ItemBody;
use Microsoft\Graph\Generated\Models\BodyType;
use Microsoft\Graph\Generated\Models\Extension;
use Microsoft\Graph\Generated\Models\OpenTypeExtension;

$graphServiceClient = new GraphServiceClient($tokenRequestContext, $scopes);

$requestBody = new Conversation();
$requestBody->setTopic('Does anyone have a second?');
$threadsConversationThread1 = new ConversationThread();
$postsPost1 = new Post();
$postsPost1Body = new ItemBody();
$postsPost1Body->setContentType(new BodyType('hTML'));
$postsPost1Body->setContent('This is urgent!');
$postsPost1->setBody($postsPost1Body);
$extensionsExtension1 = new OpenTypeExtension();
$extensionsExtension1->setOdataType('microsoft.graph.openTypeExtension');
$extensionsExtension1->setExtensionName('Com.Contoso.Benefits');
$additionalData = [
	'companyName' => 'Contoso',
	'expirationDate' => '2016-08-03T11:00:00.000Z',
	'topPicks' => [
'Employees only', 'Add spouse or guest', 'Add family', ],
];
$extensionsExtension1->setAdditionalData($additionalData);
$extensionsArray []= $extensionsExtension1;
$postsPost1->setExtensions($extensionsArray);

$postsArray []= $postsPost1;
$threadsConversationThread1->setPosts($postsArray);

$threadsArray []= $threadsConversationThread1;
$requestBody->setThreads($threadsArray);

$result = $graphServiceClient->groups()->byGroupId('group-id')->conversations()->post($requestBody)->wait();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PowerShell 

Copy

```powershell
Import-Module Microsoft.Graph.Groups

$params = @{
	Topic = "Does anyone have a second?"
	Threads = @(
		@{
			Posts = @(
				@{
					Body = @{
						ContentType = "HTML"
						Content = "This is urgent!"
					}
					Extensions = @(
						@{
							"@odata.type" = "microsoft.graph.openTypeExtension"
							extensionName = "Com.Contoso.Benefits"
							companyName = "Contoso"
							expirationDate = "2016-08-03T11:00:00.000Z"
							topPicks = @(
							"Employees only"
						"Add spouse or guest"
					"Add family"
				)
			}
		)
	}
)
}
)
}

New-MgGroupConversation -GroupId $groupId -BodyParameter $params
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Python 

Copy

```python
# Code snippets are only available for the latest version. Current version is 1.x
from msgraph import GraphServiceClient
from msgraph.generated.models.conversation import Conversation
from msgraph.generated.models.conversation_thread import ConversationThread
from msgraph.generated.models.post import Post
from msgraph.generated.models.item_body import ItemBody
from msgraph.generated.models.body_type import BodyType
from msgraph.generated.models.extension import Extension
from msgraph.generated.models.open_type_extension import OpenTypeExtension
# To initialize your graph_client, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=python
request_body = Conversation(
	topic = "Does anyone have a second?",
	threads = [
		ConversationThread(
			posts = [
				Post(
					body = ItemBody(
						content_type = BodyType.Html,
						content = "This is urgent!",
					),
					extensions = [
						OpenTypeExtension(
							odata_type = "microsoft.graph.openTypeExtension",
							extension_name = "Com.Contoso.Benefits",
							additional_data = {
									"company_name" : "Contoso",
									"expiration_date" : "2016-08-03T11:00:00.000Z",
									"top_picks" : [
										"Employees only",
										"Add spouse or guest",
										"Add family",
									],
							}
						),
					],
				),
			],
		),
	],
)

result = await graph_client.groups.by_group_id('group-id').conversations.post(request_body)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

[](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#response-5)
#### Response 5

The following example shows the response, which contains the new conversation and a thread ID. This new thread contains an automatically created post, which in turn contains the new extension.

Note: The response object shown here might be shortened for readability.

To get the new extension, first [get all the posts](https://learn.microsoft.com/en-us/graph/api/conversationthread-list-posts?view=graph-rest-1.0) in this thread, and initially there should be only one. Then apply the post ID and the extension name `Com.Contoso.Benefits` to [get the extension](https://learn.microsoft.com/en-us/graph/api/opentypeextension-get?view=graph-rest-1.0).

 HTTP 

Copy

```http
HTTP/1.1 201 Created
Content-type: application/json

{
    "@odata.context": "https://graph.microsoft.com/v1.0/$metadata#groups('37df2ff0-0de0-4c33-8aee-75289364aef6')/conversations/$entity",
    "id": "AAQkADJToRlbJ5Mg7TFM7H-j3Y=",
    "threads": [
        {
            "id": "AAQkADJDtMUzsf_PdhAAswJOhGVsnkyDtMUzsf_Pdg=="
        }
    ]
}
```

* * *

Feedback
--------

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

* * *

Additional resources
--------------------

Events

[AI Apps & Agents Dev Days](https://aka.ms/AIAppsandAgentsLearn)

Mar 16, 8 AM - Mar 16, 8 AM

Experiment with what's next in AI-driven apps and agent design

[Register now](https://aka.ms/AIAppsandAgentsLearn)

* * *

*   Last updated on 04/17/2024

In this article
---------------

1.   [Permissions](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#permissions)
2.   [HTTP request](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#http-request)
3.   [Path parameters](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#path-parameters)
4.   [Request headers](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#request-headers)
5.   [Request body](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#request-body)
6.   [Response](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#response)
7.   [Examples](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#examples)

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

Ask Learn
---------

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/graph/api/opentypeextension-post-opentypeextension?view=graph-rest-1.0#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fopentypeextension-post-opentypeextension%3Fview%3Dgraph-rest-1.0)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0
---
Title: Use the Microsoft To Do API - Microsoft Graph v1.0

URL Source: https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0

Markdown Content:
Use the Microsoft To Do API - Microsoft Graph v1.0 | Microsoft Learn
===============

[Skip to main content](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#main)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#)

Microsoft Build 2026
--------------------

June 2-3, 2026

Go deep on real code and real systems in San Francisco and online

[Learn more](https://aka.ms/MSBuild_FY26_BN_MSLearn_Hero)

Dismiss alert

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#)

![Image 2](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0)

![Image 3](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#)

![Image 4](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0)

![Image 5](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#)

[Microsoft Graph](https://learn.microsoft.com/en-us/graph/)
*   [Guides](https://learn.microsoft.com/en-us/graph/overview)
*   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
*   Resources
    *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
    *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
    *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
    *   [Community calls](https://aka.ms/M365DevCalls)
    *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
    *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
    *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
    *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
    *   [Support](https://developer.microsoft.com/en-us/graph/support)
    *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
    *   Developer program
        *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
        *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
        *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
        *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

*   More
    *   [Guides](https://learn.microsoft.com/en-us/graph/overview)
    *   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
    *   Resources
        *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
        *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
        *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
        *   [Community calls](https://aka.ms/M365DevCalls)
        *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
        *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
        *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
        *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
        *   [Support](https://developer.microsoft.com/en-us/graph/support)
        *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
        *   Developer program
            *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
            *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
            *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
            *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

[Download SDKs](https://learn.microsoft.com/graph/sdks/sdks-overview)[Open Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer)

Version Microsoft Graph REST API v1.0
*   [1.0](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0)
*   [beta](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-beta)

Search 

 Suggestions will filter as you type 

*   [Overview of Microsoft Graph](https://learn.microsoft.com/en-us/graph/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [What's new](https://learn.microsoft.com/en-us/graph/whats-new-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [API changelog](https://developer.microsoft.com/en-us/graph/changelog)
*   [Quick start](https://developer.microsoft.com/en-us/graph/quick-start)
*   [Authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference?view=graph-rest-1.0)
*   [Use the API](https://learn.microsoft.com/en-us/graph/use-the-api?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use SDKs](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use the toolkit](https://learn.microsoft.com/en-us/graph/toolkit/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Deploy with Bicep](https://learn.microsoft.com/en-us/graph/templates?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Known issues](https://developer.microsoft.com/graph/known-issues)
*   [Errors](https://learn.microsoft.com/en-us/graph/errors?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   API v1.0 reference
    *   [Overview](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0&preserve-view=true)
    *   Users
    *   Groups
    *   Applications
    *   Agents
    *   Backup storage
    *   Calendars
    *   Change notifications
    *   Compliance
    *   Cross-device experiences
    *   Customer booking
    *   Device and app management
    *   Education
    *   Employee experience
    *   Extensions
    *   External data connections
    *   Files
    *   Identity and access
    *   Mail
    *   Notes
    *   People and workplace intelligence
    *   Personal contacts
    *   Reports
    *   Partner billing reports
    *   Search
    *   Security
    *   Sites and lists
    *   Tasks and plans
    *   Teamwork and communications
    *   To-do tasks
        *   [Overview](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0)
        *   To-do task list
        *   To-do task
        *   Task file attachment
        *   Checklist item
        *   Linked resource

    *   Workbooks and charts

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

Ask Learn Ask Learn Focus mode

Table of contents[Read in English](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0)Add to Collections Add to plan[Edit](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/v1.0/resources/todo-overview.md)

* * *

#### Share via

[Facebook](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Ftodo-overview%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Dfacebook)[x.com](https://twitter.com/intent/tweet?original_referer=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Ftodo-overview%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Dtwitter&tw_p=tweetbutton&url=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Ftodo-overview%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Dtwitter)[LinkedIn](https://www.linkedin.com/feed/?shareActive=true&text=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Ftodo-overview%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Dlinkedin)[Email](mailto:?subject=%5BShared%20Article%5D%20Use%20the%20Microsoft%20To%20Do%20API%20-%20Microsoft%20Graph%20v1.0%20%7C%20Microsoft%20Learn&body=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Ftodo-overview%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Demail)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#) or [changing directories](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0).

Use the Microsoft To Do API
===========================

Feedback

 Summarize this article for me 

In this article
---------------

1.   [Task list](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#task-list)
2.   [Task](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#task)
3.   [Checklist item](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#checklist-item)
4.   [Linked resource](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#linked-resource)
5.   [Track changes using delta query](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#track-changes-using-delta-query)

Use the Microsoft Graph To Do API to create an app that connects with tasks across Microsoft To Do clients. Build a variety of experiences with tasks, such as the following:

*   Create tasks from your app’s workflow, for example, from email or notifications, and save them in To Do. Use the [linkedResource](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0) entity to store the link back to your app.
*   Sync your app’s existing tasks with To Do and create a single task view for better prioritization and manageability.
*   Manage To Do tasks in a custom business application.

The API supports both delegated and application permissions.

Before starting with the To Do API, take a look at the resources and how they relate to one another.

![Image 6: Screenshot highlighting To Do API entities. Screenshot shows list of task lists on the left, tasks within a specific task list in the center and, on the right, checklist items and linked resource along with other task properties.](https://learn.microsoft.com/en-us/graph/images/tasks-api-entities.png)

[](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#task-list)
Task list
---------

A [todoTaskList](https://learn.microsoft.com/en-us/graph/api/resources/todotasklist?view=graph-rest-1.0) represents a logical container of [todoTask](https://learn.microsoft.com/en-us/graph/api/resources/todotask?view=graph-rest-1.0) resources. You can currently create tasks only in a task list. To [get all your task lists](https://learn.microsoft.com/en-us/graph/api/todotasklist-get?view=graph-rest-1.0), make the following HTTP request:

 HTTP 

Copy

```http
GET /me/todo/lists
```

[](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#task)
Task
----

A [todoTask](https://learn.microsoft.com/en-us/graph/api/resources/todotask?view=graph-rest-1.0) represents a task, i.e. a piece of work or personal item that can be tracked and completed. To get your tasks from a task list, make the following HTTP request:

 HTTP 

Copy

```http
GET /me/todo/lists/{todoTaskListId}/tasks
```

[](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#checklist-item)
Checklist item
--------------

A [checklistItem](https://learn.microsoft.com/en-us/graph/api/resources/checklistitem?view=graph-rest-1.0) represents a subtask in a bigger [todoTask](https://learn.microsoft.com/en-us/graph/api/resources/todotask?view=graph-rest-1.0). **ChecklistItem** allows breaking down a complex task into more actionable, smaller tasks. To get a **checklistItem** from a task, make the following HTTP request:

 HTTP 

Copy

```http
GET /me/todo/lists/{todoTaskListId}/tasks/{todoTaskId}/checklistItems/{checklistItems}
```

[](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#linked-resource)
Linked resource
---------------

A [linkedResource](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0) represents any item from a partner application related to the task, for example, an item like email from where a task was created. You can use it to store information and the link back to the related item in your app. To get a linked resource from a task, make the following HTTP request:

 HTTP 

Copy

```http
GET /me/todo/lists/{todoTaskListId}/tasks/{todoTaskId}/linkedresources/{linkedResourceId}
```

[](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#track-changes-using-delta-query)
Track changes using delta query
-------------------------------

For performance reasons, you may want to maintain a local cache of objects, and periodically synchronize the local cache with the server, using [delta query](https://learn.microsoft.com/en-us/graph/delta-query-overview).

The following To Do API resources support delta query:

*   [todoTask](https://learn.microsoft.com/en-us/graph/api/resources/todotask?view=graph-rest-1.0) collection in a task list
*   [todoTaskList](https://learn.microsoft.com/en-us/graph/api/resources/todotasklist?view=graph-rest-1.0)

* * *

Feedback
--------

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

* * *

Additional resources
--------------------

Events

[AI Apps & Agents Dev Days](https://aka.ms/AIAppsandAgentsLearn)

Mar 16, 8 AM - Mar 16, 8 AM

Experiment with what's next in AI-driven apps and agent design

[Register now](https://aka.ms/AIAppsandAgentsLearn)

* * *

*   Last updated on 03/06/2024

In this article
---------------

1.   [Task list](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#task-list)
2.   [Task](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#task)
3.   [Checklist item](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#checklist-item)
4.   [Linked resource](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#linked-resource)
5.   [Track changes using delta query](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#track-changes-using-delta-query)

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

Ask Learn
---------

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Ftodo-overview%3Fview%3Dgraph-rest-1.0)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/graph/api/todotasklist-list?view=graph-rest-1.0
---
Title: 404 - Content not found

URL Source: https://learn.microsoft.com/en-us/graph/api/todotasklist-list?view=graph-rest-1.0

Warning: Target URL returned error 404: Not Found

Markdown Content:
404 - Content not found
===============

[Skip to main content](https://learn.microsoft.com/en-us/graph/api/todotasklist-list?view=graph-rest-1.0#main)

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/todotasklist-list?view=graph-rest-1.0#)

![Image 1](https://learn.microsoft.com/en-us/graph/api/todotasklist-list?view=graph-rest-1.0)

![Image 2](https://learn.microsoft.com/en-us/graph/api/todotasklist-list?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/todotasklist-list?view=graph-rest-1.0#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/todotasklist-list?view=graph-rest-1.0#)

![Image 3](https://learn.microsoft.com/en-us/graph/api/todotasklist-list?view=graph-rest-1.0)

![Image 4](https://learn.microsoft.com/en-us/graph/api/todotasklist-list?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/todotasklist-list?view=graph-rest-1.0#)

![Image 5](https://learn.microsoft.com/en-us/media/learn/not-found/learn-not-found-dark-mode.png?branch=main)![Image 6](https://learn.microsoft.com/en-us/media/learn/not-found/learn-not-found-light-mode.png?branch=main)

404 - Page not found
====================

We couldn't find this page. You can try [signing in](https://learn.microsoft.com/en-us/graph/api/todotasklist-list?view=graph-rest-1.0#), or choosing from the relevant [search results](https://learn.microsoft.com/en-us/search/index?search=graph%20api%20todotasklist%20list) below:

We couldn't find this page. You can try [changing directories](https://learn.microsoft.com/en-us/graph/api/todotasklist-list?view=graph-rest-1.0#), or choosing from the relevant [search results](https://learn.microsoft.com/en-us/search/index?search=graph%20api%20todotasklist%20list) below:

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Ftodotasklist-list%3Fview%3Dgraph-rest-1.0)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/graph/api/todotask-post?view=graph-rest-1.0
---
Title: 404 - Content not found

URL Source: https://learn.microsoft.com/en-us/graph/api/todotask-post?view=graph-rest-1.0

Warning: Target URL returned error 404: Not Found

Markdown Content:
404 - Content not found
===============

[Skip to main content](https://learn.microsoft.com/en-us/graph/api/todotask-post?view=graph-rest-1.0#main)

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/todotask-post?view=graph-rest-1.0#)

![Image 1](https://learn.microsoft.com/en-us/graph/api/todotask-post?view=graph-rest-1.0)

![Image 2](https://learn.microsoft.com/en-us/graph/api/todotask-post?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/todotask-post?view=graph-rest-1.0#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/todotask-post?view=graph-rest-1.0#)

![Image 3](https://learn.microsoft.com/en-us/graph/api/todotask-post?view=graph-rest-1.0)

![Image 4](https://learn.microsoft.com/en-us/graph/api/todotask-post?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/todotask-post?view=graph-rest-1.0#)

![Image 5](https://learn.microsoft.com/en-us/media/learn/not-found/learn-not-found-dark-mode.png?branch=main)![Image 6](https://learn.microsoft.com/en-us/media/learn/not-found/learn-not-found-light-mode.png?branch=main)

404 - Page not found
====================

We couldn't find this page. You can try [signing in](https://learn.microsoft.com/en-us/graph/api/todotask-post?view=graph-rest-1.0#), or choosing from the relevant [search results](https://learn.microsoft.com/en-us/search/index?search=graph%20api%20todotask%20post) below:

We couldn't find this page. You can try [changing directories](https://learn.microsoft.com/en-us/graph/api/todotask-post?view=graph-rest-1.0#), or choosing from the relevant [search results](https://learn.microsoft.com/en-us/search/index?search=graph%20api%20todotask%20post) below:

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Ftodotask-post%3Fview%3Dgraph-rest-1.0)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0
---
Title: Update todoTask - Microsoft Graph v1.0

URL Source: https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0

Published Time: Sat, 20 Dec 2025 00:42:13 GMT

Markdown Content:
Update todoTask - Microsoft Graph v1.0 | Microsoft Learn
===============

[Skip to main content](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#main)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#)

Microsoft Build 2026
--------------------

June 2-3, 2026

Go deep on real code and real systems in San Francisco and online

[Learn more](https://aka.ms/MSBuild_FY26_BN_MSLearn_Hero)

Dismiss alert

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#)

![Image 1](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0)

![Image 2](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#)

![Image 3](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0)

![Image 4](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#)

[Microsoft Graph](https://learn.microsoft.com/en-us/graph/)
*   [Guides](https://learn.microsoft.com/en-us/graph/overview)
*   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
*   Resources
    *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
    *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
    *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
    *   [Community calls](https://aka.ms/M365DevCalls)
    *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
    *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
    *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
    *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
    *   [Support](https://developer.microsoft.com/en-us/graph/support)
    *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
    *   Developer program
        *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
        *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
        *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
        *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

*   More
    *   [Guides](https://learn.microsoft.com/en-us/graph/overview)
    *   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
    *   Resources
        *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
        *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
        *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
        *   [Community calls](https://aka.ms/M365DevCalls)
        *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
        *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
        *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
        *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
        *   [Support](https://developer.microsoft.com/en-us/graph/support)
        *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
        *   Developer program
            *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
            *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
            *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
            *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

[Download SDKs](https://learn.microsoft.com/graph/sdks/sdks-overview)[Open Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer)

Version Microsoft Graph REST API v1.0
*   [1.0](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0)
*   [beta](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-beta)

Search 

 Suggestions will filter as you type 

*   [Overview of Microsoft Graph](https://learn.microsoft.com/en-us/graph/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [What's new](https://learn.microsoft.com/en-us/graph/whats-new-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [API changelog](https://developer.microsoft.com/en-us/graph/changelog)
*   [Quick start](https://developer.microsoft.com/en-us/graph/quick-start)
*   [Authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference?view=graph-rest-1.0)
*   [Use the API](https://learn.microsoft.com/en-us/graph/use-the-api?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use SDKs](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use the toolkit](https://learn.microsoft.com/en-us/graph/toolkit/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Deploy with Bicep](https://learn.microsoft.com/en-us/graph/templates?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Known issues](https://developer.microsoft.com/graph/known-issues)
*   [Errors](https://learn.microsoft.com/en-us/graph/errors?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   API v1.0 reference
    *   [Overview](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0&preserve-view=true)
    *   Users
    *   Groups
    *   Applications
    *   Agents
    *   Backup storage
    *   Calendars
    *   Change notifications
    *   Compliance
    *   Cross-device experiences
    *   Customer booking
    *   Device and app management
    *   Education
    *   Employee experience
    *   Extensions
    *   External data connections
    *   Files
    *   Identity and access
    *   Mail
    *   Notes
    *   People and workplace intelligence
    *   Personal contacts
    *   Reports
    *   Partner billing reports
    *   Search
    *   Security
    *   Sites and lists
    *   Tasks and plans
    *   Teamwork and communications
    *   To-do tasks
        *   [Overview](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0)
        *   To-do task list
        *   To-do task
            *   [To-do task](https://learn.microsoft.com/en-us/graph/api/resources/todotask?view=graph-rest-1.0)
            *   [List tasks](https://learn.microsoft.com/en-us/graph/api/todotasklist-list-tasks?view=graph-rest-1.0)
            *   [Create task](https://learn.microsoft.com/en-us/graph/api/todotasklist-post-tasks?view=graph-rest-1.0)
            *   [Get task](https://learn.microsoft.com/en-us/graph/api/todotask-get?view=graph-rest-1.0)
            *   [Update task](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0)
            *   [Delete task](https://learn.microsoft.com/en-us/graph/api/todotask-delete?view=graph-rest-1.0)
            *   [List checklistItems](https://learn.microsoft.com/en-us/graph/api/todotask-list-checklistitems?view=graph-rest-1.0)
            *   [Create checklistItem](https://learn.microsoft.com/en-us/graph/api/todotask-post-checklistitems?view=graph-rest-1.0)
            *   [List linkedResources](https://learn.microsoft.com/en-us/graph/api/todotask-list-linkedresources?view=graph-rest-1.0)
            *   [Create linkedResources](https://learn.microsoft.com/en-us/graph/api/todotask-post-linkedresources?view=graph-rest-1.0)

        *   Task file attachment
        *   Checklist item
        *   Linked resource

    *   Workbooks and charts

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

Ask Learn Ask Learn Focus mode

Table of contents[Read in English](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0&tabs=http)Add to Collections Add to plan[Edit](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/v1.0/api/todotask-update.md)

* * *

#### Share via

[Facebook](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Ftodotask-update%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dfacebook)[x.com](https://twitter.com/intent/tweet?original_referer=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Ftodotask-update%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dtwitter&tw_p=tweetbutton&url=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Ftodotask-update%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dtwitter)[LinkedIn](https://www.linkedin.com/feed/?shareActive=true&text=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Ftodotask-update%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dlinkedin)[Email](mailto:?subject=%5BShared%20Article%5D%20Update%20todoTask%20-%20Microsoft%20Graph%20v1.0%20%7C%20Microsoft%20Learn&body=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Ftodotask-update%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Demail)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#) or [changing directories](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0).

Update todoTask
===============

Feedback

 Summarize this article for me 

In this article
---------------

1.   [Permissions](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#permissions)
2.   [HTTP request](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#http-request)
3.   [Request headers](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#request-headers)
4.   [Request body](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#request-body)
5.   [Response](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#response)
6.   [Examples](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#examples)

Show 2 more

Namespace: microsoft.graph

Update the properties of a [todoTask](https://learn.microsoft.com/en-us/graph/api/resources/todotask?view=graph-rest-1.0) object.

This API is available in the following [national cloud deployments](https://learn.microsoft.com/en-us/graph/deployments).

Expand table

| Global service | US Government L4 | US Government L5 (DOD) | China operated by 21Vianet |
| --- | --- | --- | --- |
| ✅ | ✅ | ✅ | ❌ |

[](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#permissions)
Permissions
-----------

Choose the permission or permissions marked as least privileged for this API. Use a higher privileged permission or permissions [only if your app requires it](https://learn.microsoft.com/en-us/graph/permissions-overview#best-practices-for-using-microsoft-graph-permissions). For details about delegated and application permissions, see [Permission types](https://learn.microsoft.com/en-us/graph/permissions-overview#permission-types). To learn more about these permissions, see the [permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference).

Expand table

| Permission type | Least privileged permissions | Higher privileged permissions |
| --- | --- | --- |
| Delegated (work or school account) | Tasks.ReadWrite | Not available. |
| Delegated (personal Microsoft account) | Tasks.ReadWrite | Not available. |
| Application | Not supported. | Not supported. |

[](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#http-request)
HTTP request
------------

 HTTP 

Copy

```http
PATCH /me/todo/lists/{todoTaskListId}/tasks/{taskId}
PATCH /users/{id|userPrincipalName}/todo/lists/{todoTaskListId}/tasks/{taskId}
```

[](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#request-headers)
Request headers
---------------

Expand table

| Name | Description |
| --- | --- |
| Authorization | Bearer {token}. Required. Learn more about [authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/auth-concepts). |
| Content-Type | application/json. Required. |

[](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#request-body)
Request body
------------

In the request body, supply a JSON representation of the [todoTask](https://learn.microsoft.com/en-us/graph/api/resources/todotask?view=graph-rest-1.0) object.

The following table lists the properties that are required when you create the [todoTask](https://learn.microsoft.com/en-us/graph/api/resources/todotask?view=graph-rest-1.0).

Expand table

| Property | Type | Description |
| --- | --- | --- |
| id | String | The unique identifier of the task. Inherited from [entity](https://learn.microsoft.com/en-us/graph/api/resources/entity?view=graph-rest-1.0) |
| body | [itemBody](https://learn.microsoft.com/en-us/graph/api/resources/itembody?view=graph-rest-1.0) | The task body that typically contains information about the task. Note that only HTML type is supported. |
| categories | String collection | The categories associated with the task. Each category corresponds to the **displayName** property of an [outlookCategory](https://learn.microsoft.com/en-us/graph/api/resources/outlookcategory?view=graph-rest-1.0) that the user has defined. |
| completedDateTime | [dateTimeTimeZone](https://learn.microsoft.com/en-us/graph/api/resources/datetimetimezone?view=graph-rest-1.0) | The date in the specified time zone that the task was finished. |
| dueDateTime | [dateTimeTimeZone](https://learn.microsoft.com/en-us/graph/api/resources/datetimetimezone?view=graph-rest-1.0) | The date in the specified time zone that the task is to be finished. |
| importance | importance | The importance of the event. The possible values are: `low`, `normal`, `high`. |
| isReminderOn | Boolean | Set to true if an alert is set to remind the user of the task. |
| recurrence | [patternedRecurrence](https://learn.microsoft.com/en-us/graph/api/resources/patternedrecurrence?view=graph-rest-1.0) | The recurrence pattern for the task. |
| reminderDateTime | [dateTimeTimeZone](https://learn.microsoft.com/en-us/graph/api/resources/datetimetimezone?view=graph-rest-1.0) | The date and time for a reminder alert of the task to occur. |
| startDateTime | [dateTimeTimeZone](https://learn.microsoft.com/en-us/graph/api/resources/datetimetimezone?view=graph-rest-1.0) | The date in the specified time zone at which the task is scheduled to start. |
| status | taskStatus | Indicates state or progress of the task. The possible values are: `notStarted`, `inProgress`, `completed`, `waitingOnOthers`, `deferred`. |
| title | String | A brief description of the task. |
| createdDateTime | DateTimeOffset | The date and time when the task was created. By default, it is in UTC. You can provide a custom time zone in the request header. |
| lastModifiedDateTime | DateTimeOffset | The date and time when the task was last modified. By default, it is in UTC. You can provide a custom time zone in the request header. |
| bodyLastModifiedDateTime | DateTimeOffset | The date and time when the task body was last modified. By default, it is in UTC. You can provide a custom time zone in the request header. |

[](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#response)
Response
--------

If successful, this method returns a `200 OK` response code and an updated [todoTask](https://learn.microsoft.com/en-us/graph/api/resources/todotask?view=graph-rest-1.0) object in the response body.

[](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#examples)
Examples
--------

[](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#request)
### Request

*   [HTTP](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#tabpanel_1_http)
*   [C#](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#tabpanel_1_csharp)
*   [Go](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#tabpanel_1_go)
*   [Java](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#tabpanel_1_java)
*   [JavaScript](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#tabpanel_1_javascript)
*   [PHP](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#tabpanel_1_php)
*   [PowerShell](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#tabpanel_1_powershell)
*   [Python](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#tabpanel_1_python)

 HTTP 

Copy

```http
PATCH https://graph.microsoft.com/v1.0/me/todo/lists/AAMkADA1MTHgwAAA=/tasks/721a35e2-35e2-721a-e235-1a72e2351a72
Content-Type: application/json

{
   "dueDateTime":{
      "dateTime":"2020-07-25T16:00:00",
      "timeZone":"Eastern Standard Time"
   }
}
```

 C# 

Copy

```csharp
// Code snippets are only available for the latest version. Current version is 5.x

// Dependencies
using Microsoft.Graph.Models;

var requestBody = new TodoTask
{
	DueDateTime = new DateTimeTimeZone
	{
		DateTime = "2020-07-25T16:00:00",
		TimeZone = "Eastern Standard Time",
	},
};

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=csharp
var result = await graphClient.Me.Todo.Lists["{todoTaskList-id}"].Tasks["{todoTask-id}"].PatchAsync(requestBody);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Go 

Copy

```go
// Code snippets are only available for the latest major version. Current major version is $v1.*

// Dependencies
import (
	  "context"
	  msgraphsdk "github.com/microsoftgraph/msgraph-sdk-go"
	  graphmodels "github.com/microsoftgraph/msgraph-sdk-go/models"
	  //other-imports
)

requestBody := graphmodels.NewTodoTask()
dueDateTime := graphmodels.NewDateTimeTimeZone()
dateTime := "2020-07-25T16:00:00"
dueDateTime.SetDateTime(&dateTime) 
timeZone := "Eastern Standard Time"
dueDateTime.SetTimeZone(&timeZone) 
requestBody.SetDueDateTime(dueDateTime)

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=go
tasks, err := graphClient.Me().Todo().Lists().ByTodoTaskListId("todoTaskList-id").Tasks().ByTodoTaskId("todoTask-id").Patch(context.Background(), requestBody, nil)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Java 

Copy

```java
// Code snippets are only available for the latest version. Current version is 6.x

GraphServiceClient graphClient = new GraphServiceClient(requestAdapter);

TodoTask todoTask = new TodoTask();
DateTimeTimeZone dueDateTime = new DateTimeTimeZone();
dueDateTime.setDateTime("2020-07-25T16:00:00");
dueDateTime.setTimeZone("Eastern Standard Time");
todoTask.setDueDateTime(dueDateTime);
TodoTask result = graphClient.me().todo().lists().byTodoTaskListId("{todoTaskList-id}").tasks().byTodoTaskId("{todoTask-id}").patch(todoTask);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 JavaScript 

Copy

```javascript
const options = {
	authProvider,
};

const client = Client.init(options);

const todoTask = {
   dueDateTime: {
      dateTime: '2020-07-25T16:00:00',
      timeZone: 'Eastern Standard Time'
   }
};

await client.api('/me/todo/lists/AAMkADA1MTHgwAAA=/tasks/721a35e2-35e2-721a-e235-1a72e2351a72')
	.update(todoTask);
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PHP 

Copy

```php
<?php
use Microsoft\Graph\GraphServiceClient;
use Microsoft\Graph\Generated\Models\TodoTask;
use Microsoft\Graph\Generated\Models\DateTimeTimeZone;

$graphServiceClient = new GraphServiceClient($tokenRequestContext, $scopes);

$requestBody = new TodoTask();
$dueDateTime = new DateTimeTimeZone();
$dueDateTime->setDateTime('2020-07-25T16:00:00');
$dueDateTime->setTimeZone('Eastern Standard Time');
$requestBody->setDueDateTime($dueDateTime);

$result = $graphServiceClient->me()->todo()->lists()->byTodoTaskListId('todoTaskList-id')->tasks()->byTodoTaskId('todoTask-id')->patch($requestBody)->wait();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PowerShell 

Copy

```powershell
Import-Module Microsoft.Graph.Users

$params = @{
	dueDateTime = @{
		dateTime = "2020-07-25T16:00:00"
		timeZone = "Eastern Standard Time"
	}
}

# A UPN can also be used as -UserId.
Update-MgUserTodoListTask -UserId $userId -TodoTaskListId $todoTaskListId -TodoTaskId $todoTaskId -BodyParameter $params
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Python 

Copy

```python
# Code snippets are only available for the latest version. Current version is 1.x
from msgraph import GraphServiceClient
from msgraph.generated.models.todo_task import TodoTask
from msgraph.generated.models.date_time_time_zone import DateTimeTimeZone
# To initialize your graph_client, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=python
request_body = TodoTask(
	due_date_time = DateTimeTimeZone(
		date_time = "2020-07-25T16:00:00",
		time_zone = "Eastern Standard Time",
	),
)

result = await graph_client.me.todo.lists.by_todo_task_list_id('todoTaskList-id').tasks.by_todo_task_id('todoTask-id').patch(request_body)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

[](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#response-1)
### Response

**Note:** The response object shown here might be shortened for readability.

 HTTP 

Copy

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
    "@odata.context": "https://graph.microsoft.com/v1.0/$metadata#tasks/$entity",
    "@odata.etag": "W/\"s8/ERWT3WEeFpBGD0bDgAA+TWq9g==\"",
    "importance": "low",
    "isReminderOn": false,
    "status": "notStarted",
    "title": "Shop for dinner",
    "createdDateTime": "2020-07-22T10:39:03.7937971Z",
    "lastModifiedDateTime": "2020-07-22T12:02:10.8835421Z",
    "categories": [],
    "id": "721a35e2-35e2-721a-e235-1a72e2351a72",
    "body": {
        "content": "",
        "contentType": "text"
    },
    "dueDateTime": {
        "dateTime": "2020-08-25T04:00:00.0000000",
        "timeZone": "UTC"
    }
}
```

* * *

Feedback
--------

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

* * *

Additional resources
--------------------

Events

[AI Apps & Agents Dev Days](https://aka.ms/AIAppsandAgentsLearn)

Mar 16, 8 AM - Mar 16, 8 AM

Experiment with what's next in AI-driven apps and agent design

[Register now](https://aka.ms/AIAppsandAgentsLearn)

* * *

*   Last updated on 07/23/2025

In this article
---------------

1.   [Permissions](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#permissions)
2.   [HTTP request](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#http-request)
3.   [Request headers](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#request-headers)
4.   [Request body](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#request-body)
5.   [Response](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#response)
6.   [Examples](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#examples)

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

Ask Learn
---------

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Ftodotask-update%3Fview%3Dgraph-rest-1.0)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0
---
Title: linkedResource resource type - Microsoft Graph v1.0

URL Source: https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0

Markdown Content:
linkedResource resource type - Microsoft Graph v1.0 | Microsoft Learn
===============

[Skip to main content](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0#main)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0#)

Microsoft Build 2026
--------------------

June 2-3, 2026

Go deep on real code and real systems in San Francisco and online

[Learn more](https://aka.ms/MSBuild_FY26_BN_MSLearn_Hero)

Dismiss alert

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0#)

![Image 3](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0)

![Image 4](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0#)

![Image 5](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0)

![Image 6](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0#)

[Microsoft Graph](https://learn.microsoft.com/en-us/graph/)
*   [Guides](https://learn.microsoft.com/en-us/graph/overview)
*   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
*   Resources
    *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
    *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
    *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
    *   [Community calls](https://aka.ms/M365DevCalls)
    *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
    *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
    *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
    *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
    *   [Support](https://developer.microsoft.com/en-us/graph/support)
    *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
    *   Developer program
        *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
        *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
        *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
        *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

*   More
    *   [Guides](https://learn.microsoft.com/en-us/graph/overview)
    *   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
    *   Resources
        *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
        *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
        *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
        *   [Community calls](https://aka.ms/M365DevCalls)
        *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
        *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
        *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
        *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
        *   [Support](https://developer.microsoft.com/en-us/graph/support)
        *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
        *   Developer program
            *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
            *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
            *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
            *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

[Download SDKs](https://learn.microsoft.com/graph/sdks/sdks-overview)[Open Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer)

Version Microsoft Graph REST API v1.0
*   [1.0](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0)
*   [beta](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-beta)

Search 

 Suggestions will filter as you type 

*   [Overview of Microsoft Graph](https://learn.microsoft.com/en-us/graph/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [What's new](https://learn.microsoft.com/en-us/graph/whats-new-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [API changelog](https://developer.microsoft.com/en-us/graph/changelog)
*   [Quick start](https://developer.microsoft.com/en-us/graph/quick-start)
*   [Authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference?view=graph-rest-1.0)
*   [Use the API](https://learn.microsoft.com/en-us/graph/use-the-api?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use SDKs](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use the toolkit](https://learn.microsoft.com/en-us/graph/toolkit/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Deploy with Bicep](https://learn.microsoft.com/en-us/graph/templates?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Known issues](https://developer.microsoft.com/graph/known-issues)
*   [Errors](https://learn.microsoft.com/en-us/graph/errors?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   API v1.0 reference
    *   [Overview](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0&preserve-view=true)
    *   Users
    *   Groups
    *   Applications
    *   Agents
    *   Backup storage
    *   Calendars
    *   Change notifications
    *   Compliance
    *   Cross-device experiences
    *   Customer booking
    *   Device and app management
    *   Education
    *   Employee experience
    *   Extensions
    *   External data connections
    *   Files
    *   Identity and access
    *   Mail
    *   Notes
    *   People and workplace intelligence
    *   Personal contacts
    *   Reports
    *   Partner billing reports
    *   Search
    *   Security
    *   Sites and lists
    *   Tasks and plans
    *   Teamwork and communications
    *   To-do tasks
        *   [Overview](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0)
        *   To-do task list
        *   To-do task
        *   Task file attachment
        *   Checklist item
        *   Linked resource
            *   [Linked resource](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0)
            *   [List](https://learn.microsoft.com/en-us/graph/api/todotask-list-linkedresources?view=graph-rest-1.0)
            *   [Create](https://learn.microsoft.com/en-us/graph/api/todotask-post-linkedresources?view=graph-rest-1.0)
            *   [Get](https://learn.microsoft.com/en-us/graph/api/linkedresource-get?view=graph-rest-1.0)
            *   [Update](https://learn.microsoft.com/en-us/graph/api/linkedresource-update?view=graph-rest-1.0)
            *   [Delete](https://learn.microsoft.com/en-us/graph/api/linkedresource-delete?view=graph-rest-1.0)

    *   Workbooks and charts

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

Ask Learn Ask Learn Focus mode

Table of contents[Read in English](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0)Add to Collections Add to plan[Edit](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/v1.0/resources/linkedresource.md)

* * *

#### Share via

[Facebook](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Flinkedresource%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Dfacebook)[x.com](https://twitter.com/intent/tweet?original_referer=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Flinkedresource%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Dtwitter&tw_p=tweetbutton&url=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Flinkedresource%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Dtwitter)[LinkedIn](https://www.linkedin.com/feed/?shareActive=true&text=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Flinkedresource%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Dlinkedin)[Email](mailto:?subject=%5BShared%20Article%5D%20linkedResource%20resource%20type%20-%20Microsoft%20Graph%20v1.0%20%7C%20Microsoft%20Learn&body=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Flinkedresource%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Demail)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0#) or [changing directories](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0).

linkedResource resource type
============================

Feedback

 Summarize this article for me 

In this article
---------------

1.   [Methods](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0#methods)
2.   [Properties](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0#properties)
3.   [Relationships](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0#relationships)
4.   [JSON representation](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0#json-representation)

Namespace: microsoft.graph

Represents an item in a partner application related to a [todoTask](https://learn.microsoft.com/en-us/graph/api/resources/todotask?view=graph-rest-1.0). An example is an email from where the task was created. A **linkedResource** object stores information about that source application, and lets you link back to the related item. You can see the **linkedResource** in the task details view, as shown.

![Image 7: Linked resource in task details pane](https://learn.microsoft.com/en-us/graph/images/todo-linkedresource-taskdetail.png)

Some **linkedResource** objects are not associated with any web URLs, in which case, the **webUrl** property is not required. For example, the linked item can be from a custom business app or native platform app, such as an SMS app on a mobile phone. The following is how a **linkedResource** appears with and without a URL.

![Image 8: Linked resource with and without URL](https://learn.microsoft.com/en-us/graph/images/todo-linkedresource.png)

[](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0#methods)
Methods
-------

Expand table

| Method | Return type | Description |
| --- | --- | --- |
| [List](https://learn.microsoft.com/en-us/graph/api/todotask-list-linkedresources?view=graph-rest-1.0) | [linkedResource](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0) collection | Get the linkedResources from the linkedResources navigation property. |
| [Create](https://learn.microsoft.com/en-us/graph/api/todotask-post-linkedresources?view=graph-rest-1.0) | [linkedResource](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0) | Create a new linkedResources object. |
| [Get](https://learn.microsoft.com/en-us/graph/api/linkedresource-get?view=graph-rest-1.0) | [linkedResource](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0) | Read the properties and relationships of a [linkedResource](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0) object. |
| [Update](https://learn.microsoft.com/en-us/graph/api/linkedresource-update?view=graph-rest-1.0) | [linkedResource](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0) | Update the properties of a [linkedResource](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0) object. |
| [Delete](https://learn.microsoft.com/en-us/graph/api/linkedresource-delete?view=graph-rest-1.0) | None | Delete a [linkedResource](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0) object. |

[](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0#properties)
Properties
----------

Expand table

| Property | Type | Description |
| --- | --- | --- |
| applicationName | String | The app name of the source that sends the **linkedResource**. |
| displayName | String | The title of the **linkedResource**. |
| externalId | String | ID of the object that is associated with this task on the third-party/partner system. |
| id | String | Server generated ID for the **linkedResource**. Inherited from [entity](https://learn.microsoft.com/en-us/graph/api/resources/entity?view=graph-rest-1.0). |
| webUrl | String | Deep link to the **linkedResource**. |

[](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0#relationships)
Relationships
-------------

None.

[](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0#json-representation)
JSON representation
-------------------

The following JSON representation shows the resource type.

 JSON 

Copy

```json
{
  "@odata.type": "#microsoft.graph.linkedResource",
  "applicationName": "String",
  "displayName": "String",
  "externalId": "String",
  "id": "String (identifier)",
  "webUrl": "String"
}
```

* * *

Feedback
--------

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

* * *

Additional resources
--------------------

Events

[AI Apps & Agents Dev Days](https://aka.ms/AIAppsandAgentsLearn)

Mar 16, 8 AM - Mar 16, 8 AM

Experiment with what's next in AI-driven apps and agent design

[Register now](https://aka.ms/AIAppsandAgentsLearn)

* * *

*   Last updated on 07/22/2024

In this article
---------------

1.   [Methods](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0#methods)
2.   [Properties](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0#properties)
3.   [Relationships](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0#relationships)
4.   [JSON representation](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0#json-representation)

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

Ask Learn
---------

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/graph/api/resources/linkedresource?view=graph-rest-1.0#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Flinkedresource%3Fview%3Dgraph-rest-1.0)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0
---
Title: messageRule resource type - Microsoft Graph v1.0

URL Source: https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0

Markdown Content:
messageRule resource type - Microsoft Graph v1.0 | Microsoft Learn
===============

[Skip to main content](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0#main)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0#)

Microsoft Build 2026
--------------------

June 2-3, 2026

Go deep on real code and real systems in San Francisco and online

[Learn more](https://aka.ms/MSBuild_FY26_BN_MSLearn_Hero)

Dismiss alert

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0#)

![Image 1](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0)

![Image 2](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0#)

![Image 3](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0)

![Image 4](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0#)

[Microsoft Graph](https://learn.microsoft.com/en-us/graph/)
*   [Guides](https://learn.microsoft.com/en-us/graph/overview)
*   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
*   Resources
    *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
    *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
    *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
    *   [Community calls](https://aka.ms/M365DevCalls)
    *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
    *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
    *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
    *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
    *   [Support](https://developer.microsoft.com/en-us/graph/support)
    *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
    *   Developer program
        *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
        *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
        *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
        *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

*   More
    *   [Guides](https://learn.microsoft.com/en-us/graph/overview)
    *   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
    *   Resources
        *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
        *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
        *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
        *   [Community calls](https://aka.ms/M365DevCalls)
        *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
        *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
        *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
        *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
        *   [Support](https://developer.microsoft.com/en-us/graph/support)
        *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
        *   Developer program
            *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
            *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
            *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
            *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

[Download SDKs](https://learn.microsoft.com/graph/sdks/sdks-overview)[Open Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer)

Version Microsoft Graph REST API v1.0
*   [1.0](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0)
*   [beta](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-beta)

Search 

 Suggestions will filter as you type 

*   [Overview of Microsoft Graph](https://learn.microsoft.com/en-us/graph/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [What's new](https://learn.microsoft.com/en-us/graph/whats-new-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [API changelog](https://developer.microsoft.com/en-us/graph/changelog)
*   [Quick start](https://developer.microsoft.com/en-us/graph/quick-start)
*   [Authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference?view=graph-rest-1.0)
*   [Use the API](https://learn.microsoft.com/en-us/graph/use-the-api?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use SDKs](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use the toolkit](https://learn.microsoft.com/en-us/graph/toolkit/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Deploy with Bicep](https://learn.microsoft.com/en-us/graph/templates?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Known issues](https://developer.microsoft.com/graph/known-issues)
*   [Errors](https://learn.microsoft.com/en-us/graph/errors?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   API v1.0 reference
    *   [Overview](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0&preserve-view=true)
    *   Users
    *   Groups
    *   Applications
    *   Agents
    *   Backup storage
    *   Calendars
    *   Change notifications
    *   Compliance
    *   Cross-device experiences
    *   Customer booking
    *   Device and app management
    *   Education
    *   Employee experience
    *   Extensions
    *   External data connections
    *   Files
    *   Identity and access
    *   Mail
        *   [Overview](https://learn.microsoft.com/en-us/graph/api/resources/mail-api-overview?view=graph-rest-1.0)
        *   Message
        *   Attachment
        *   Outlook category
        *   Mail folder
        *   Mail search folder
        *   Message rule
            *   [Message rule](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0)
            *   [List rules](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messagerules?view=graph-rest-1.0)
            *   [Get rule](https://learn.microsoft.com/en-us/graph/api/messagerule-get?view=graph-rest-1.0)
            *   [Create rule](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-messagerules?view=graph-rest-1.0)
            *   [Update rule](https://learn.microsoft.com/en-us/graph/api/messagerule-update?view=graph-rest-1.0)
            *   [Delete rule](https://learn.microsoft.com/en-us/graph/api/messagerule-delete?view=graph-rest-1.0)

        *   Message trace
        *   Focused Inbox
        *   Extended properties

    *   Notes
    *   People and workplace intelligence
    *   Personal contacts
    *   Reports
    *   Partner billing reports
    *   Search
    *   Security
    *   Sites and lists
    *   Tasks and plans
    *   Teamwork and communications
    *   To-do tasks
    *   Workbooks and charts

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

Ask Learn Ask Learn Focus mode

Table of contents[Read in English](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0)Add to Collections Add to plan[Edit](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/v1.0/resources/messagerule.md)

* * *

#### Share via

[Facebook](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Fmessagerule%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Dfacebook)[x.com](https://twitter.com/intent/tweet?original_referer=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Fmessagerule%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Dtwitter&tw_p=tweetbutton&url=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Fmessagerule%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Dtwitter)[LinkedIn](https://www.linkedin.com/feed/?shareActive=true&text=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Fmessagerule%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Dlinkedin)[Email](mailto:?subject=%5BShared%20Article%5D%20messageRule%20resource%20type%20-%20Microsoft%20Graph%20v1.0%20%7C%20Microsoft%20Learn&body=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Fmessagerule%3Fview%3Dgraph-rest-1.0%26WT.mc_id%3Demail)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0#) or [changing directories](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0).

messageRule resource type
=========================

Feedback

 Summarize this article for me 

In this article
---------------

1.   [Methods](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0#methods)
2.   [Properties](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0#properties)
3.   [JSON representation](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0#json-representation)

Namespace: microsoft.graph

Represents a rule that applies to messages in the Inbox of a user.

In Outlook, you can set up rules for incoming messages in the Inbox to carry out specific actions upon certain conditions.

Programmatically, you can access rules through the **messageRules** navigation property of the Inbox [folder](https://learn.microsoft.com/en-us/graph/api/resources/mailfolder?view=graph-rest-1.0). Each rule is represented by this **messageRule** resource, available rule actions are represented by the [messageRuleActions](https://learn.microsoft.com/en-us/graph/api/resources/messageruleactions?view=graph-rest-1.0) complex type, and available rule conditions and exceptions are represented by the [messageRulePredicates](https://learn.microsoft.com/en-us/graph/api/resources/messagerulepredicates?view=graph-rest-1.0) complex type.

[](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0#methods)
Methods
-------

Expand table

| Method | Return Type | Description |
| --- | --- | --- |
| [List rules](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messagerules?view=graph-rest-1.0) | [messageRule](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0) collection | Get all the **messageRule** objects defined for the user's Inbox. |
| [Get rule](https://learn.microsoft.com/en-us/graph/api/messagerule-get?view=graph-rest-1.0) | [messageRule](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0) | Read the properties and relationships of a **messageRule** object. |
| [Create rule](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-messagerules?view=graph-rest-1.0) | [messageRule](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0) | Create a **messageRule** object by specifying a set of conditions and actions. |
| [Update rule](https://learn.microsoft.com/en-us/graph/api/messagerule-update?view=graph-rest-1.0) | [messageRule](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0) | Change writable properties on a **messageRule** object and save the changes. |
| [Delete rule](https://learn.microsoft.com/en-us/graph/api/messagerule-delete?view=graph-rest-1.0) | None | Delete the specified **messageRule** object. |

[](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0#properties)
Properties
----------

Expand table

| Property | Type | Description |
| --- | --- | --- |
| actions | [messageRuleActions](https://learn.microsoft.com/en-us/graph/api/resources/messageruleactions?view=graph-rest-1.0) | Actions to be taken on a message when the corresponding conditions are fulfilled. |
| conditions | [messageRulePredicates](https://learn.microsoft.com/en-us/graph/api/resources/messagerulepredicates?view=graph-rest-1.0) | Conditions that when fulfilled trigger the corresponding actions for that rule. |
| displayName | String | The display name of the rule. |
| exceptions | [messageRulePredicates](https://learn.microsoft.com/en-us/graph/api/resources/messagerulepredicates?view=graph-rest-1.0) | Exception conditions for the rule. |
| hasError | Boolean | Indicates whether the rule is in an error condition. Read-only. |
| id | String | The unique identifier of the rule. Read-only. |
| isEnabled | Boolean | Indicates whether the rule is enabled to be applied to messages. |
| isReadOnly | Boolean | Indicates if the rule is read-only and cannot be modified or deleted by the rules REST API. |
| sequence | Int32 | Indicates the order in which the rule is executed, among other rules. |

[](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0#json-representation)
JSON representation
-------------------

The following JSON representation shows the resource type.

 JSON 

Copy

```json
{
  "actions": {"@odata.type": "microsoft.graph.messageRuleActions"},
  "conditions": {"@odata.type": "microsoft.graph.messageRulePredicates"},
  "displayName": "String",
  "exceptions": {"@odata.type": "microsoft.graph.messageRulePredicates"},
  "hasError": "Boolean",
  "id": "String",
  "isEnabled": "Boolean",
  "isReadOnly": "Boolean",
  "sequence": "Int32"
}
```

* * *

Feedback
--------

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

* * *

Additional resources
--------------------

Events

[AI Apps & Agents Dev Days](https://aka.ms/AIAppsandAgentsLearn)

Mar 16, 8 AM - Mar 16, 8 AM

Experiment with what's next in AI-driven apps and agent design

[Register now](https://aka.ms/AIAppsandAgentsLearn)

* * *

*   Last updated on 05/23/2024

In this article
---------------

1.   [Methods](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0#methods)
2.   [Properties](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0#properties)
3.   [JSON representation](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0#json-representation)

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

Ask Learn
---------

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2Fresources%2Fmessagerule%3Fview%3Dgraph-rest-1.0)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0
---
Title: Get rule - Microsoft Graph v1.0

URL Source: https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0

Published Time: Sat, 20 Dec 2025 00:42:13 GMT

Markdown Content:
Get rule - Microsoft Graph v1.0 | Microsoft Learn
===============

[Skip to main content](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#main)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#)

Microsoft Build 2026
--------------------

June 2-3, 2026

Go deep on real code and real systems in San Francisco and online

[Learn more](https://aka.ms/MSBuild_FY26_BN_MSLearn_Hero)

Dismiss alert

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#)

![Image 1](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0)

![Image 2](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#)

![Image 3](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0)

![Image 4](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#)

[Microsoft Graph](https://learn.microsoft.com/en-us/graph/)
*   [Guides](https://learn.microsoft.com/en-us/graph/overview)
*   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
*   Resources
    *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
    *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
    *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
    *   [Community calls](https://aka.ms/M365DevCalls)
    *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
    *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
    *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
    *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
    *   [Support](https://developer.microsoft.com/en-us/graph/support)
    *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
    *   Developer program
        *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
        *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
        *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
        *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

*   More
    *   [Guides](https://learn.microsoft.com/en-us/graph/overview)
    *   [API Reference](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)
    *   Resources
        *   [All resources](https://developer.microsoft.com/en-us/graph/gallery)
        *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/microsoft-graph/)
        *   [Changelog](https://developer.microsoft.com/en-us/graph/changelog)
        *   [Community calls](https://aka.ms/M365DevCalls)
        *   [Samples & SDKs](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Samples,SDKs)
        *   [Training](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Training)
        *   [Tools](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Tools)
        *   [Videos & podcasts](https://developer.microsoft.com/en-us/graph/gallery/?filterBy=Podcasts,Videos)
        *   [Support](https://developer.microsoft.com/en-us/graph/support)
        *   [My apps](https://go.microsoft.com/fwlink/?linkid=2083908)
        *   Developer program
            *   [Join](https://developer.microsoft.com/en-us/microsoft-365/dev-program)
            *   [Dashboard](https://developer.microsoft.com/en-us/microsoft-365/profile)
            *   [Developer program docs](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program)
            *   [FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)

[Download SDKs](https://learn.microsoft.com/graph/sdks/sdks-overview)[Open Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer)

Version Microsoft Graph REST API v1.0
*   [1.0](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0)
*   [beta](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-beta)

Search 

 Suggestions will filter as you type 

*   [Overview of Microsoft Graph](https://learn.microsoft.com/en-us/graph/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [What's new](https://learn.microsoft.com/en-us/graph/whats-new-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [API changelog](https://developer.microsoft.com/en-us/graph/changelog)
*   [Quick start](https://developer.microsoft.com/en-us/graph/quick-start)
*   [Authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference?view=graph-rest-1.0)
*   [Use the API](https://learn.microsoft.com/en-us/graph/use-the-api?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use SDKs](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Use the toolkit](https://learn.microsoft.com/en-us/graph/toolkit/overview?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Deploy with Bicep](https://learn.microsoft.com/en-us/graph/templates?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   [Known issues](https://developer.microsoft.com/graph/known-issues)
*   [Errors](https://learn.microsoft.com/en-us/graph/errors?context=graph%2Fapi%2F1.0&view=graph-rest-1.0)
*   API v1.0 reference
    *   [Overview](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0&preserve-view=true)
    *   Users
    *   Groups
    *   Applications
    *   Agents
    *   Backup storage
    *   Calendars
    *   Change notifications
    *   Compliance
    *   Cross-device experiences
    *   Customer booking
    *   Device and app management
    *   Education
    *   Employee experience
    *   Extensions
    *   External data connections
    *   Files
    *   Identity and access
    *   Mail
        *   [Overview](https://learn.microsoft.com/en-us/graph/api/resources/mail-api-overview?view=graph-rest-1.0)
        *   Message
        *   Attachment
        *   Outlook category
        *   Mail folder
        *   Mail search folder
        *   Message rule
            *   [Message rule](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0)
            *   [List rules](https://learn.microsoft.com/en-us/graph/api/mailfolder-list-messagerules?view=graph-rest-1.0)
            *   [Get rule](https://learn.microsoft.com/en-us/graph/api/messagerule-get?view=graph-rest-1.0)
            *   [Create rule](https://learn.microsoft.com/en-us/graph/api/mailfolder-post-messagerules?view=graph-rest-1.0)
            *   [Update rule](https://learn.microsoft.com/en-us/graph/api/messagerule-update?view=graph-rest-1.0)
            *   [Delete rule](https://learn.microsoft.com/en-us/graph/api/messagerule-delete?view=graph-rest-1.0)

        *   Message trace
        *   Focused Inbox
        *   Extended properties

    *   Notes
    *   People and workplace intelligence
    *   Personal contacts
    *   Reports
    *   Partner billing reports
    *   Search
    *   Security
    *   Sites and lists
    *   Tasks and plans
    *   Teamwork and communications
    *   To-do tasks
    *   Workbooks and charts

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

1.   [Learn](https://learn.microsoft.com/en-us/?view=graph-rest-1.0)
2.   [Microsoft Graph](https://learn.microsoft.com/en-us/graph/?view=graph-rest-1.0)

Ask Learn Ask Learn Focus mode

Table of contents[Read in English](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0&tabs=http)Add to Collections Add to plan[Edit](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/v1.0/api/messagerule-get.md)

* * *

#### Share via

[Facebook](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2FmessageRule-get%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dfacebook)[x.com](https://twitter.com/intent/tweet?original_referer=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2FmessageRule-get%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dtwitter&tw_p=tweetbutton&url=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2FmessageRule-get%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dtwitter)[LinkedIn](https://www.linkedin.com/feed/?shareActive=true&text=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2FmessageRule-get%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Dlinkedin)[Email](mailto:?subject=%5BShared%20Article%5D%20Get%20rule%20-%20Microsoft%20Graph%20v1.0%20%7C%20Microsoft%20Learn&body=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2FmessageRule-get%3Fview%3Dgraph-rest-1.0%26tabs%3Dhttp%26WT.mc_id%3Demail)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#) or [changing directories](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0).

Get rule
========

Feedback

 Summarize this article for me 

In this article
---------------

1.   [Permissions](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#permissions)
2.   [HTTP request](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#http-request)
3.   [Optional query parameters](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#optional-query-parameters)
4.   [Request headers](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#request-headers)
5.   [Request body](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#request-body)
6.   [Response](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#response)
7.   [Example](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#example)

Show 3 more

Namespace: microsoft.graph

Get the properties and relationships of a [messageRule](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0) object.

This API is available in the following [national cloud deployments](https://learn.microsoft.com/en-us/graph/deployments).

Expand table

| Global service | US Government L4 | US Government L5 (DOD) | China operated by 21Vianet |
| --- | --- | --- | --- |
| ✅ | ✅ | ✅ | ❌ |

[](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#permissions)
Permissions
-----------

Choose the permission or permissions marked as least privileged for this API. Use a higher privileged permission or permissions [only if your app requires it](https://learn.microsoft.com/en-us/graph/permissions-overview#best-practices-for-using-microsoft-graph-permissions). For details about delegated and application permissions, see [Permission types](https://learn.microsoft.com/en-us/graph/permissions-overview#permission-types). To learn more about these permissions, see the [permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference).

Expand table

| Permission type | Least privileged permissions | Higher privileged permissions |
| --- | --- | --- |
| Delegated (work or school account) | MailboxSettings.Read | Not available. |
| Delegated (personal Microsoft account) | MailboxSettings.Read | Not available. |
| Application | MailboxSettings.Read | Not available. |

[](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#http-request)
HTTP request
------------

 HTTP 

Copy

```http
GET /me/mailFolders/inbox/messageRules/{id}
GET /users/{id | userPrincipalName}/mailFolders/inbox/messageRules/{id}
```

[](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#optional-query-parameters)
Optional query parameters
-------------------------

This method supports the [OData Query Parameters](https://learn.microsoft.com/en-us/graph/query-parameters) to help customize the response.

[](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#request-headers)
Request headers
---------------

Expand table

| Name | Description |
| --- | --- |
| Authorization | Bearer {token}. Required. Learn more about [authentication and authorization](https://learn.microsoft.com/en-us/graph/auth/auth-concepts). |

[](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#request-body)
Request body
------------

Don't supply a request body for this method.

[](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#response)
Response
--------

If successful, this method returns a `200 OK` response code and [messageRule](https://learn.microsoft.com/en-us/graph/api/resources/messagerule?view=graph-rest-1.0) object in the response body.

[](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#example)
Example
-------

[](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#request)
##### Request

The following example shows a request.

*   [HTTP](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#tabpanel_1_http)
*   [C#](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#tabpanel_1_csharp)
*   [Go](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#tabpanel_1_go)
*   [Java](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#tabpanel_1_java)
*   [JavaScript](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#tabpanel_1_javascript)
*   [PHP](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#tabpanel_1_php)
*   [PowerShell](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#tabpanel_1_powershell)
*   [Python](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#tabpanel_1_python)

 msgraph 

Copy Try It

```msgraph
GET https://graph.microsoft.com/v1.0/me/mailFolders/inbox/messageRules/AQAABHg9by8=
```

 C# 

Copy

```csharp
// Code snippets are only available for the latest version. Current version is 5.x

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=csharp
var result = await graphClient.Me.MailFolders["{mailFolder-id}"].MessageRules["{messageRule-id}"].GetAsync();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Go 

Copy

```go
// Code snippets are only available for the latest major version. Current major version is $v1.*

// Dependencies
import (
	  "context"
	  msgraphsdk "github.com/microsoftgraph/msgraph-sdk-go"
	  //other-imports
)

// To initialize your graphClient, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=go
messageRules, err := graphClient.Me().MailFolders().ByMailFolderId("mailFolder-id").MessageRules().ByMessageRuleId("messageRule-id").Get(context.Background(), nil)
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Java 

Copy

```java
// Code snippets are only available for the latest version. Current version is 6.x

GraphServiceClient graphClient = new GraphServiceClient(requestAdapter);

MessageRule result = graphClient.me().mailFolders().byMailFolderId("{mailFolder-id}").messageRules().byMessageRuleId("{messageRule-id}").get();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 JavaScript 

Copy

```javascript
const options = {
	authProvider,
};

const client = Client.init(options);

let messageRule = await client.api('/me/mailFolders/inbox/messageRules/AQAABHg9by8=')
	.get();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PHP 

Copy

```php
<?php
use Microsoft\Graph\GraphServiceClient;

$graphServiceClient = new GraphServiceClient($tokenRequestContext, $scopes);

$result = $graphServiceClient->me()->mailFolders()->byMailFolderId('mailFolder-id')->messageRules()->byMessageRuleId('messageRule-id')->get()->wait();
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 PowerShell 

Copy

```powershell
Import-Module Microsoft.Graph.Mail

# A UPN can also be used as -UserId.
Get-MgUserMailFolderMessageRule -UserId $userId -MailFolderId $mailFolderId -MessageRuleId $messageRuleId
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

 Python 

Copy

```python
# Code snippets are only available for the latest version. Current version is 1.x
from msgraph import GraphServiceClient
# To initialize your graph_client, see https://learn.microsoft.com/en-us/graph/sdks/create-client?from=snippets&tabs=python

result = await graph_client.me.mail_folders.by_mail_folder_id('mailFolder-id').message_rules.by_message_rule_id('messageRule-id').get()
```

> For details about how to [add the SDK](https://learn.microsoft.com/en-us/graph/sdks/sdk-installation) to your project and [create an authProvider](https://learn.microsoft.com/en-us/graph/sdks/choose-authentication-providers) instance, see the [SDK documentation](https://learn.microsoft.com/en-us/graph/sdks/sdks-overview).

[](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#response-1)
##### Response

The following example shows the response. By default, the date-time properties in the response are in UTC.

Note: The response object shown here might be shortened for readability.

 HTTP 

Copy

```http
HTTP/1.1 200 OK
Content-type: application/json

{
  "@odata.context":"https://graph.microsoft.com/v1.0/$metadata#Me/mailFolders('inbox')/messageRules/$entity",
  "id":"AQAAAJ5dZqA=",
  "displayName":"From partner",
  "sequence":2,
  "isEnabled":true,
  "hasError":false,
  "isReadOnly":false,
  "conditions":{
    "senderContains":[
      "ADELE"
    ]
  },
  "actions":{
    "stopProcessingRules":true,
    "forwardTo":[
      {
        "emailAddress":{
          "name":"Alex Wilbur",
          "address":"AlexW@contoso.com"
        }
      }
    ]
  }
}
```

* * *

Feedback
--------

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

* * *

Additional resources
--------------------

Events

[AI Apps & Agents Dev Days](https://aka.ms/AIAppsandAgentsLearn)

Mar 16, 8 AM - Mar 16, 8 AM

Experiment with what's next in AI-driven apps and agent design

[Register now](https://aka.ms/AIAppsandAgentsLearn)

* * *

*   Last updated on 07/23/2025

In this article
---------------

1.   [Permissions](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#permissions)
2.   [HTTP request](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#http-request)
3.   [Optional query parameters](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#optional-query-parameters)
4.   [Request headers](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#request-headers)
5.   [Request body](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#request-body)
6.   [Response](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#response)
7.   [Example](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#example)

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

Ask Learn
---------

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/graph/api/messageRule-get?view=graph-rest-1.0#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2FmessageRule-get%3Fview%3Dgraph-rest-1.0)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/graph/api/messageRule-list?view=graph-rest-beta
---
Title: 404 - Content not found

URL Source: https://learn.microsoft.com/en-us/graph/api/messageRule-list?view=graph-rest-beta

Warning: Target URL returned error 404: Not Found

Markdown Content:
404 - Content not found
===============

[Skip to main content](https://learn.microsoft.com/en-us/graph/api/messageRule-list?view=graph-rest-beta#main)

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/messageRule-list?view=graph-rest-beta#)

![Image 1](https://learn.microsoft.com/en-us/graph/api/messageRule-list?view=graph-rest-beta)

![Image 2](https://learn.microsoft.com/en-us/graph/api/messageRule-list?view=graph-rest-beta)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/messageRule-list?view=graph-rest-beta#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/messageRule-list?view=graph-rest-beta#)

![Image 3](https://learn.microsoft.com/en-us/graph/api/messageRule-list?view=graph-rest-beta)

![Image 4](https://learn.microsoft.com/en-us/graph/api/messageRule-list?view=graph-rest-beta)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/messageRule-list?view=graph-rest-beta#)

![Image 5](https://learn.microsoft.com/en-us/media/learn/not-found/learn-not-found-dark-mode.png?branch=main)![Image 6](https://learn.microsoft.com/en-us/media/learn/not-found/learn-not-found-light-mode.png?branch=main)

404 - Page not found
====================

We couldn't find this page. You can try [signing in](https://learn.microsoft.com/en-us/graph/api/messageRule-list?view=graph-rest-beta#), or choosing from the relevant [search results](https://learn.microsoft.com/en-us/search/index?search=graph%20api%20messageRule%20list) below:

We couldn't find this page. You can try [changing directories](https://learn.microsoft.com/en-us/graph/api/messageRule-list?view=graph-rest-beta#), or choosing from the relevant [search results](https://learn.microsoft.com/en-us/search/index?search=graph%20api%20messageRule%20list) below:

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2FmessageRule-list%3Fview%3Dgraph-rest-beta)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/graph/api/messageRule-post?view=graph-rest-beta
---
Title: 404 - Content not found

URL Source: https://learn.microsoft.com/en-us/graph/api/messageRule-post?view=graph-rest-beta

Warning: Target URL returned error 404: Not Found

Markdown Content:
404 - Content not found
===============

[Skip to main content](https://learn.microsoft.com/en-us/graph/api/messageRule-post?view=graph-rest-beta#main)

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/messageRule-post?view=graph-rest-beta#)

![Image 1](https://learn.microsoft.com/en-us/graph/api/messageRule-post?view=graph-rest-beta)

![Image 2](https://learn.microsoft.com/en-us/graph/api/messageRule-post?view=graph-rest-beta)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/messageRule-post?view=graph-rest-beta#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/graph/api/messageRule-post?view=graph-rest-beta#)

![Image 3](https://learn.microsoft.com/en-us/graph/api/messageRule-post?view=graph-rest-beta)

![Image 4](https://learn.microsoft.com/en-us/graph/api/messageRule-post?view=graph-rest-beta)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/graph/api/messageRule-post?view=graph-rest-beta#)

![Image 5](https://learn.microsoft.com/en-us/media/learn/not-found/learn-not-found-dark-mode.png?branch=main)![Image 6](https://learn.microsoft.com/en-us/media/learn/not-found/learn-not-found-light-mode.png?branch=main)

404 - Page not found
====================

We couldn't find this page. You can try [signing in](https://learn.microsoft.com/en-us/graph/api/messageRule-post?view=graph-rest-beta#), or choosing from the relevant [search results](https://learn.microsoft.com/en-us/search/index?search=graph%20api%20messageRule%20post) below:

We couldn't find this page. You can try [changing directories](https://learn.microsoft.com/en-us/graph/api/messageRule-post?view=graph-rest-beta#), or choosing from the relevant [search results](https://learn.microsoft.com/en-us/search/index?search=graph%20api%20messageRule%20post) below:

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fgraph%2Fapi%2FmessageRule-post%3Fview%3Dgraph-rest-beta)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/outlook-add-ins-overview
---
Title: Outlook add-ins overview - Office Add-ins

URL Source: https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/outlook-add-ins-overview

Published Time: Fri, 27 Feb 2026 03:04:49 GMT

Markdown Content:
Outlook add-ins are solutions that extend the functionality of the Outlook client through a web-based platform. Outlook add-ins have the following key aspects.

*   The same add-in and business logic works across web (Microsoft 365 and Outlook.com), desktop (Outlook on Windows ([new](https://support.microsoft.com/office/656bb8d9-5a60-49b2-a98b-ba7822bc7627) and classic) and on Mac), and mobile.
*   Outlook add-ins consist of a manifest, which describes how the add-in integrates into Outlook (for example, a button, task pane, or event). It also includes JavaScript and HTML code, which make up the UI and business logic of the add-in.
*   Outlook add-ins can be acquired from [Microsoft Marketplace](https://marketplace.microsoft.com/) or [sideloaded](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/sideload-outlook-add-ins-for-testing) by end users or administrators.
*   Outlook add-ins require a network connection to run.

Outlook add-ins are different from COM or VSTO add-ins, which are older integrations specific to Outlook running on Windows. Unlike COM add-ins, Outlook add-ins don't have any code physically installed on the user's device or Outlook client. For an Outlook add-in, Outlook reads the manifest and hooks up the specified controls in the UI, and then loads the JavaScript and HTML. The web components all run in the context of a browser or webview control in a sandbox.

Important

*   COM and VSTO add-ins aren't supported in the [new Outlook on Windows](https://support.microsoft.com/office/656bb8d9-5a60-49b2-a98b-ba7822bc7627). However, these add-ins are still supported in the classic Outlook on Windows desktop client. To learn more, see [Develop Outlook add-ins for new Outlook on Windows](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/one-outlook).

*   In classic Outlook on Windows, it isn't recommended to install COM add-ins alongside Office web add-ins, especially if they operate on the same surface or mail item. The operations performed by COM and web add-ins could interfere with each other and lead to unexpected behavior. If you need to support both COM and web add-in versions of your solution, you must specify the COM solution as an equivalent add-in. To learn more, see [Make your Office Add-in compatible with an existing COM or VSTO add-in](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/make-office-add-in-compatible-with-existing-com-add-in).

Outlook add-ins are supported in Outlook on the web, Outlook on Windows (new and classic), Outlook on Mac, Outlook on iOS, Outlook on Android, and Outlook.com. Not all of the newest features are supported in all clients at the same time. For details about feature support on clients and servers, see [Requirement sets supported by Exchange servers and Outlook clients](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/outlook/outlook-api-requirement-sets#requirement-sets-supported-by-exchange-servers-and-outlook-clients) and articles specific to those features.

On supported Outlook clients, add-ins can run on Outlook.com (consumer or personal) and Microsoft 365 business mailbox accounts. For more information on Microsoft accounts, see [What's the difference between a Microsoft account and a work or school account?](https://support.microsoft.com/account-billing/72f10e1e-cab8-4950-a8da-7c45339575b0).

While non-Microsoft mailbox accounts, such as Gmail and Yahoo Mail, can be added to certain Outlook clients, Outlook add-ins aren't always supported on these accounts. The following table outlines add-in support on non-Microsoft accounts for each Outlook client.

| Outlook client | Add-in support on non-Microsoft accounts |
| --- | --- |
| Web | Not supported. |
| new Outlook on Windows | Not supported. |
| classic Outlook on Windows | Not supported. |
| Mac | * If a non-Microsoft account was added using the IMAP CloudCache option, add-ins are supported. * If a non-Microsoft account was added using the IMAP Direct option, add-ins aren't supported. |
| Mobile (Android and iOS) | Not supported. |

When using non-Microsoft accounts that support add-ins in Outlook, note that you must first select a folder or item in the non-Microsoft mailbox to load the add-in.

An add-in defines how it integrates with Outlook and the context in which it's available, including the types of mail items and Outlook modes (read or compose).

Extension points define where an add-in integrates with Outlook. Add-ins can activate and run on messages and appointments in read and compose mode. The following are specific scenarios.

*   Composing a new message, meeting request, or appointment.
*   Viewing a message, meeting request, meeting response, or meeting cancellation.
*   Viewing or editing an existing appointment, or meeting item in which the user is the organizer.
*   Viewing a meeting item in which the user is an attendee.
*   Composing an inline response message or replying to a message in a separate window.
*   Editing a response (**Accept**, **Tentative**, or **Decline**) to a meeting request or meeting item.
*   Proposing a new time for a meeting item.
*   Forwarding or replying to a meeting request or meeting item.

Note

Add-ins that interact with the user's calendar, meetings, or appointments are available only if the user opens the calendar in Outlook, not Teams. However, you can create a Teams meeting app and surface it in Outlook. For more information, see [Extend a Teams meeting app to Outlook](https://learn.microsoft.com/en-us/microsoftteams/platform/m365-apps/extend-m365-meeting-app).

Add-ins can integrate with Outlook in the following ways.

*   Add-ins can declare buttons that appear in command surfaces across messages and appointments. Add-in buttons can either open a task pane or run a function. For more information, see [Add-in commands](https://learn.microsoft.com/en-us/office/dev/add-ins/design/add-in-commands).

![Image 1: Add-in command buttons on the ribbon.](https://learn.microsoft.com/en-us/office/dev/add-ins/images/outlook-windows-ribbon.png)

*   Add-ins can perform tasks when a specific event occurs. For more information, see [Activate add-ins with events](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/event-based-activation).

*   Add-ins can be invoked from an [actionable message](https://learn.microsoft.com/en-us/outlook/actionable-messages/invoke-add-in).

*   Add-ins can link off regular expression matches in messages and appointments. For more information, see [Contextual Outlook add-ins](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/contextual-outlook-add-ins).

Important

Entity-based contextual Outlook add-ins are now retired. As an alternative solution, implement regular expression rules in your contextual add-in. For guidance on how to implement these rules, see [Contextual Outlook add-ins](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/contextual-outlook-add-ins). 

Outlook add-ins activate when the user is composing or reading a message or appointment, but not other item types. However, add-ins are _not_ activated if the current message item, in a compose or read form, is one of the following:

*   Protected by Information Rights Management (IRM) or encrypted in other ways for protection and accessed from Outlook on mobile devices. A digitally-signed message is an example since digital signing relies on one of these mechanisms. To learn more about IRM support in Outlook add-ins, see [Mail items protected by IRM](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/outlook-add-ins-overview#mail-items-protected-by-irm).

*   An IRM-protected mail item with a sensitivity label that has the **Allow programmatic access** custom policy option set to `false`. To learn more about IRM support in Outlook add-ins, see [Mail items protected by IRM](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/outlook-add-ins-overview#mail-items-protected-by-irm).

*   A delivery report or notification that has the message class IPM.Report.*, including delivery and Non-Delivery Report (NDR) reports, and read, non-read, and delay notifications.

*   A .msg or .eml file which is an attachment to another message.

*   A .msg or .eml file opened from the file system.

*   In a [group mailbox](https://learn.microsoft.com/en-us/microsoft-365/admin/create-groups/compare-groups?view=o365-worldwide&preserve-view=true#shared-mailboxes), in a shared mailbox*, in another user's mailbox*, in an [archive mailbox](https://learn.microsoft.com/en-us/purview/archive-mailboxes), or in a public folder.

*   Using a custom form.

*   Created through Simple MAPI. Simple MAPI is used when an Office user creates or sends an email from an Office application on Windows while Outlook is closed. For example, a user can create an Outlook email while working in Word which triggers an Outlook compose window without launching the full Outlook application. If, however, Outlook is already running when the user creates the email from Word, that isn't a Simple MAPI scenario so Outlook add-ins work in the compose form as long as other activation requirements are met.

Currently, there are additional considerations when designing and implementing add-ins for mobile clients. To learn more, see [Add support for add-in commands in Outlook on mobile devices](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/add-mobile-support).

Outlook add-ins activate on IRM-protected mail items when the item is accessed from the following supported clients.

*   Outlook on the web

*   [New Outlook on Windows](https://support.microsoft.com/office/656bb8d9-5a60-49b2-a98b-ba7822bc7627)

*   Classic Outlook on Windows starting in Version 2009 (Build 13229.10000)

Note

Digital signing relies on protection mechanisms, such as IRM. Starting in classic Outlook on Windows Version 1711 (Build 8711.1000) associated with a Microsoft 365 subscription, add-ins activate on digitally-signed messages. 
*   Outlook on Mac starting in Version 16.77 (23082700)

However, add-ins won't activate on IRM-protected items when:

*   The IRM-protected item is accessed from Outlook on mobile devices.
*   The IRM-protected item has a sensitivity label with the **Allow programmatic access** custom policy option set to `false`. For more information on custom policy options, see [Usage rights and descriptions](https://learn.microsoft.com/en-us/azure/information-protection/configure-usage-rights).

To get started building Outlook add-ins, try the following:

*   [Quick start](https://learn.microsoft.com/en-us/office/dev/add-ins/quickstarts/outlook-quickstart-yo) - Build a simple task pane.
*   [Tutorial](https://learn.microsoft.com/en-us/office/dev/add-ins/tutorials/outlook-tutorial) - Learn how to create an add-in that inserts GitHub gists into a new message.

*   [Learn about the Microsoft 365 Developer Program](https://aka.ms/m365devprogram)
*   [Best practices for developing Office Add-ins](https://learn.microsoft.com/en-us/office/dev/add-ins/concepts/add-in-development-best-practices)
*   [Outlook add-in APIs](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/apis)
*   [Understanding Outlook add-in permissions](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/understanding-outlook-add-in-permissions)
*   [Add-ins for Outlook on mobile devices](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/outlook-mobile-addins)




# SOURCE: https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests
---
Title: Office Add-ins manifest - Office Add-ins

URL Source: https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests

Markdown Content:
Office Add-ins manifest - Office Add-ins | Microsoft Learn
===============

[Skip to main content](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#main)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#)

Microsoft Build 2026
--------------------

June 2-3, 2026

Go deep on real code and real systems in San Francisco and online

[Learn more](https://aka.ms/MSBuild_FY26_BN_MSLearn_Hero)

Dismiss alert

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#)

![Image 1](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests)

![Image 2](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#)

![Image 3](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests)

![Image 4](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#)

[Office Add-ins](https://learn.microsoft.com/en-us/office/dev/add-ins/)
*   Guides
    *   [Beginners](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/learning-path-beginner)
    *   [Transition from VSTO](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/learning-path-transition)

*   Office applications
    *   [Excel](https://learn.microsoft.com/en-us/office/dev/add-ins/excel)
    *   [OneNote](https://learn.microsoft.com/en-us/office/dev/add-ins/onenote)
    *   [Outlook](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook)
    *   [PowerPoint](https://learn.microsoft.com/en-us/office/dev/add-ins/powerpoint)
    *   [Project](https://learn.microsoft.com/en-us/office/dev/add-ins/project)
    *   [Visio](https://learn.microsoft.com/en-us/office/dev/add-ins/visio)
    *   [Word](https://learn.microsoft.com/en-us/office/dev/add-ins/word)

*   Resources
    *   [Office Dev Center](https://developer.microsoft.com/office)
    *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/office-add-ins/)
    *   [Samples](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Samples,Office%20Add-ins)
    *   [Tools](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Tools,Office%20Add-ins)
    *   [Videos](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Videos,Podcasts,Office%20Add-ins)
    *   [Community Calls](https://aka.ms/M365DevCalls)
    *   [Developer Program](https://aka.ms/m365devprogram)
    *   [Support](https://developer.microsoft.com/office#officecommunity)
    *   [All Resources](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Office)

*   More
    *   Guides
        *   [Beginners](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/learning-path-beginner)
        *   [Transition from VSTO](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/learning-path-transition)

    *   Office applications
        *   [Excel](https://learn.microsoft.com/en-us/office/dev/add-ins/excel)
        *   [OneNote](https://learn.microsoft.com/en-us/office/dev/add-ins/onenote)
        *   [Outlook](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook)
        *   [PowerPoint](https://learn.microsoft.com/en-us/office/dev/add-ins/powerpoint)
        *   [Project](https://learn.microsoft.com/en-us/office/dev/add-ins/project)
        *   [Visio](https://learn.microsoft.com/en-us/office/dev/add-ins/visio)
        *   [Word](https://learn.microsoft.com/en-us/office/dev/add-ins/word)

    *   Resources
        *   [Office Dev Center](https://developer.microsoft.com/office)
        *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/office-add-ins/)
        *   [Samples](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Samples,Office%20Add-ins)
        *   [Tools](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Tools,Office%20Add-ins)
        *   [Videos](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Videos,Podcasts,Office%20Add-ins)
        *   [Community Calls](https://aka.ms/M365DevCalls)
        *   [Developer Program](https://aka.ms/m365devprogram)
        *   [Support](https://developer.microsoft.com/office#officecommunity)
        *   [All Resources](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Office)

[Free account](https://aka.ms/m365devprogram)

Search 

 Suggestions will filter as you type 

*   [Office Add-ins Documentation](https://learn.microsoft.com/en-us/office/dev/add-ins/)
*   [About Office Add-ins](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/office-add-ins)
*   Get started
*   Development lifecycle
    *   [Lifecycle overview](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/core-concepts-office-add-ins)
    *   Plan
    *   Develop
        *   [Overview](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/develop-overview)
        *   [API reference](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/javascript-api-for-office)
        *   [Understanding the Office JavaScript API](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/understanding-the-javascript-api-for-office)
        *   [Using the application-specific API model](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model)
        *   Using the Common API model
        *   Setup and run your add-in
        *   Manifest
            *   [Overview](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests)
            *   Unified manifest for Microsoft 365
            *   Add-in only manifest

        *   Privacy, security, and storage
        *   Authentication and authorization
        *   UI and UX
        *   Frameworks, IDEs, and other tools
        *   [Special requirements for add-ins on the iPad](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/develop-office-add-ins-for-the-ipad)

    *   Test and debug
    *   Publish

*   Excel
*   OneNote
*   Outlook
*   PowerPoint
*   Project
*   Visio
*   Word
*   Transition from VSTO and COM
*   Resources
*   API reference
*   Add-in only manifest reference
*   Requirement sets

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/)
2.   [Microsoft 365](https://learn.microsoft.com/en-us/microsoft-365/)
3.   [Office Add-ins](https://learn.microsoft.com/en-us/office/dev/add-ins/)

1.   [Learn](https://learn.microsoft.com/en-us/)
2.   [Microsoft 365](https://learn.microsoft.com/en-us/microsoft-365/)
3.   [Office Add-ins](https://learn.microsoft.com/en-us/office/dev/add-ins/)

Ask Learn Ask Learn Focus mode

Table of contents[Read in English](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests)Add to Collections Add to plan[Edit](https://github.com/OfficeDev/office-js-docs-pr/blob/main/docs/develop/add-in-manifests.md)

* * *

#### Share via

[Facebook](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Foffice%2Fdev%2Fadd-ins%2Fdevelop%2Fadd-in-manifests%3FWT.mc_id%3Dfacebook)[x.com](https://twitter.com/intent/tweet?original_referer=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Foffice%2Fdev%2Fadd-ins%2Fdevelop%2Fadd-in-manifests%3FWT.mc_id%3Dtwitter&tw_p=tweetbutton&url=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Foffice%2Fdev%2Fadd-ins%2Fdevelop%2Fadd-in-manifests%3FWT.mc_id%3Dtwitter)[LinkedIn](https://www.linkedin.com/feed/?shareActive=true&text=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Foffice%2Fdev%2Fadd-ins%2Fdevelop%2Fadd-in-manifests%3FWT.mc_id%3Dlinkedin)[Email](mailto:?subject=%5BShared%20Article%5D%20Office%20Add-ins%20manifest%20-%20Office%20Add-ins%20%7C%20Microsoft%20Learn&body=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Foffice%2Fdev%2Fadd-ins%2Fdevelop%2Fadd-in-manifests%3FWT.mc_id%3Demail)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#) or [changing directories](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests).

Office Add-ins manifest
=======================

Feedback

 Summarize this article for me 

In this article
---------------

1.   [Hosting requirements](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#hosting-requirements)
2.   [Best practices for submitting to Microsoft Marketplace](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#best-practices-for-submitting-to-microsoft-marketplace)
3.   [Specify domains you want to open in the add-in window](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#specify-domains-you-want-to-open-in-the-add-in-window)
4.   [Specify domains from which Office.js API calls are made](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#specify-domains-from-which-officejs-api-calls-are-made)
5.   [See also](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#see-also)

Every Office add-in has a manifest. There are two types of manifests:

*   **Add-in only manifest**: This type of manifest can be used for production add-ins in Excel, OneNote, Outlook, PowerPoint, Project, and Word. It can't be used for an app that combines an add-in with some other kind of extension of the Microsoft 365 platform. Its format is XML.
*   **Unified manifest for Microsoft 365**: This is an expanded version of the JSON-formatted manifest that has been used for years as the manifest for Teams Apps. Add-ins that use this manifest can be combined with other kinds of Apps for Microsoft 365, that is, extensions of Microsoft 365, in a single app that's installable as a unit. You can use this type of manifest for production Outlook add-ins. It's available for preview in Excel, PowerPoint, and Word add-ins.

Note

For information on clients and platforms that _directly_ support Office Add-ins that use the unified manifest for Microsoft 365, see [Office Add-ins with the unified app manifest for Microsoft 365](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/unified-manifest-overview#client-and-platform-support).

The remainder of this article is applicable to both types of manifest.

Tip

*   For an overview that is specific to the add-in only manifest, see [Office Add-ins with an add-in only manifest](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/xml-manifest-overview).
*   For an overview that's specific to the unified manifest, see [Office Add-ins with the unified manifest for Microsoft 365](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/unified-manifest-overview).
*   If you have some familiarity with the add-in only manifest, the article [Compare the add-in only manifest with the unified manifest for Microsoft 365](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/json-manifest-overview) explains the unified manifest by comparing it with the add-in only manifest.

The manifest file of an Office Add-in describes how your add-in should be activated when an end user installs and uses it with Office documents and applications.

A manifest file enables an Office Add-in to do the following:

*   Describe itself by providing an ID, version, description, display name, and default locale.

*   Specify the images used for branding the add-in and iconography used for [add-in commands](https://learn.microsoft.com/en-us/office/dev/add-ins/design/add-in-commands) in the Office app ribbon.

*   Specify how the add-in integrates with Office, including any custom UI, such as ribbon buttons the add-in creates.

*   Specify the requested default dimensions for content add-ins, and requested height for Outlook add-ins.

*   Declare permissions that the Office Add-in requires, such as reading or writing to the document.

Note

If you plan to [publish](https://learn.microsoft.com/en-us/office/dev/add-ins/publish/publish) your add-in to Microsoft Marketplace and make it available within the Office experience, make sure that you conform to the [Commercial marketplace certification policies](https://learn.microsoft.com/en-us/legal/marketplace/certification-policies).For example, to pass validation, your add-in must work across all platforms that support the methods that you define (for more information, see [section 1120.3](https://learn.microsoft.com/en-us/legal/marketplace/certification-policies#11203-functionality) and the [Office Add-in application and availability page](https://learn.microsoft.com/en-us/javascript/api/requirement-sets)).

[](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#hosting-requirements)
Hosting requirements
--------------------

All image URIs, such as those used for [add-in commands](https://learn.microsoft.com/en-us/office/dev/add-ins/design/add-in-commands), must support caching in production. The server hosting the image shouldn't return a `Cache-Control` header specifying `no-cache`, `no-store`, or similar options in the HTTP response.

All URLs to code or content files in the add-in should be **SSL-secured (HTTPS)**. While not strictly required in all add-in scenarios, using an HTTPS endpoint for your add-in is strongly recommended. Add-ins that are not SSL-secured (HTTPS) generate unsecure content warnings and errors during use. If you plan to run your add-in in Office on the web or publish your add-in to Microsoft Marketplace, it must be SSL-secured. If your add-in accesses external data and services, it should be SSL-secured to protect data in transit. Self-signed certificates can be used for development and testing, so long as the certificate is trusted on the local machine.

[](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#best-practices-for-submitting-to-microsoft-marketplace)
Best practices for submitting to Microsoft Marketplace
------------------------------------------------------

Make sure that the add-in ID is a valid and unique GUID. Various GUID generator tools are available on the web that you can use to create a unique GUID.

Add-ins submitted to Microsoft Marketplace must also include a support URL in the manifest. For more information, see [Validation policies for apps and add-ins submitted to Microsoft Marketplace](https://learn.microsoft.com/en-us/legal/marketplace/certification-policies).

[](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#specify-domains-you-want-to-open-in-the-add-in-window)
Specify domains you want to open in the add-in window
-----------------------------------------------------

When running in Office on the web or [new Outlook on Windows](https://support.microsoft.com/office/656bb8d9-5a60-49b2-a98b-ba7822bc7627), your task pane can be navigated to any URL. However, in desktop platforms, if your add-in tries to go to a URL in a domain other than the domain that hosts the start page (as specified in the manifest file), that URL opens in a new browser window outside the add-in pane of the Office application.

To override this (desktop Office) behavior, specify each domain you want to open in the add-in window in the manifest. If the add-in tries to go to a URL in a domain that is in the list, then it opens in the task pane in both Office on the web and desktop. If it tries to go to a URL that isn't in the list, then, in desktop Office, that URL opens in a new browser window (outside the add-in pane).

Note

There are two exceptions to this behavior.

*   It applies only to the root pane of the add-in. If there is an iframe embedded in the add-in page, the iframe can be directed to any URL regardless of whether it is listed in the manifest, even in desktop Office.
*   When a dialog is opened with the [displayDialogAsync](https://learn.microsoft.com/en-us/javascript/api/office/office.ui?view=common-js&preserve-view=true#office-office-ui-displaydialogasync-member(1)) API, the URL that is passed to the method must be in the same domain as the add-in, but the dialog can then be directed to any URL regardless of whether it is listed in the manifest, even in desktop Office.

[](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#specify-domains-from-which-officejs-api-calls-are-made)
Specify domains from which Office.js API calls are made
-------------------------------------------------------

Your add-in can make Office.js API calls from the add-in's domain referenced in the manifest file. If you have other iframes within your add-in that need to access Office.js APIs, add the domain of that source URL to the manifest file. If an iframe with a source not listed in the manifest attempts to make an Office.js API call, then the add-in will receive a [permission denied error](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/javascript-api-for-office-error-codes).

[](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#see-also)
See also
--------

*   [Specify Office applications and API requirements](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/specify-office-hosts-and-api-requirements)
*   [Localization for Office Add-ins](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/localization)

 Collaborate with us on GitHub 

 The source for this content can be found on GitHub, where you can also create and review issues and pull requests. For more information, see [our contributor guide](https://github.com/OfficeDev/office-js-docs-pr/blob/main/Contributing.md). 

Office Add-ins feedback

Office Add-ins is an open source project. Select a link to provide feedback:

[Open a documentation issue](https://github.com/OfficeDev/office-js-docs-pr/issues/new?template=3_customer-feedback.yml&pageUrl=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Foffice%2Fdev%2Fadd-ins%2Fdevelop%2Fadd-in-manifests&pageQueryParams=&contentSourceUrl=https%3A%2F%2Fgithub.com%2FOfficeDev%2Foffice-js-docs-pr%2Fblob%2Fmain%2Fdocs%2Fdevelop%2Fadd-in-manifests.md&documentVersionIndependentId=a2851e98-268b-e65e-05eb-7ac3e21fe1ca&platformId=05d9228c-6084-3a55-ce61-c293703db90a&feedback=%0A%0A%5BEnter+feedback+here%5D%0A&author=%40o365devx&metadata=*+ID%3A+06f7f7e8-5b8a-e257-74be-77b47f048503%0A*+PlatformId%3A+05d9228c-6084-3a55-ce61-c293703db90a+%0A*+Service%3A+**microsoft-365**%0A*+Sub-service%3A+**add-ins**)[Provide product feedback](https://aka.ms/office-addins-dev-questions)

* * *

Feedback
--------

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

* * *

Additional resources
--------------------

* * *

*   Last updated on 11/06/2025

In this article
---------------

1.   [Hosting requirements](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#hosting-requirements)
2.   [Best practices for submitting to Microsoft Marketplace](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#best-practices-for-submitting-to-microsoft-marketplace)
3.   [Specify domains you want to open in the add-in window](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#specify-domains-you-want-to-open-in-the-add-in-window)
4.   [Specify domains from which Office.js API calls are made](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#specify-domains-from-which-officejs-api-calls-are-made)
5.   [See also](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#see-also)

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

Ask Learn
---------

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/add-in-manifests#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Foffice%2Fdev%2Fadd-ins%2Fdevelop%2Fadd-in-manifests)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides
---
Title: VersionOverrides element in the manifest file - Office Add-ins

URL Source: https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides

Markdown Content:
VersionOverrides element in the manifest file - Office Add-ins | Microsoft Learn
===============

[Skip to main content](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides#main)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides#)

Microsoft Build 2026
--------------------

June 2-3, 2026

Go deep on real code and real systems in San Francisco and online

[Learn more](https://aka.ms/MSBuild_FY26_BN_MSLearn_Hero)

Dismiss alert

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides#)

![Image 1](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides)

![Image 2](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides#)

![Image 3](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides)

![Image 4](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides#)

[Office Add-ins](https://learn.microsoft.com/en-us/office/dev/add-ins/)
*   Guides
    *   [Beginners](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/learning-path-beginner)
    *   [Transition from VSTO](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/learning-path-transition)

*   Office applications
    *   [Excel](https://learn.microsoft.com/en-us/office/dev/add-ins/excel)
    *   [OneNote](https://learn.microsoft.com/en-us/office/dev/add-ins/onenote)
    *   [Outlook](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook)
    *   [PowerPoint](https://learn.microsoft.com/en-us/office/dev/add-ins/powerpoint)
    *   [Project](https://learn.microsoft.com/en-us/office/dev/add-ins/project)
    *   [Visio](https://learn.microsoft.com/en-us/office/dev/add-ins/visio)
    *   [Word](https://learn.microsoft.com/en-us/office/dev/add-ins/word)

*   Resources
    *   [Office Dev Center](https://developer.microsoft.com/office)
    *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/office-add-ins/)
    *   [Samples](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Samples,Office%20Add-ins)
    *   [Tools](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Tools,Office%20Add-ins)
    *   [Videos](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Videos,Podcasts,Office%20Add-ins)
    *   [Community Calls](https://aka.ms/M365DevCalls)
    *   [Developer Program](https://aka.ms/m365devprogram)
    *   [Support](https://developer.microsoft.com/office#officecommunity)
    *   [All Resources](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Office)

*   More
    *   Guides
        *   [Beginners](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/learning-path-beginner)
        *   [Transition from VSTO](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/learning-path-transition)

    *   Office applications
        *   [Excel](https://learn.microsoft.com/en-us/office/dev/add-ins/excel)
        *   [OneNote](https://learn.microsoft.com/en-us/office/dev/add-ins/onenote)
        *   [Outlook](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook)
        *   [PowerPoint](https://learn.microsoft.com/en-us/office/dev/add-ins/powerpoint)
        *   [Project](https://learn.microsoft.com/en-us/office/dev/add-ins/project)
        *   [Visio](https://learn.microsoft.com/en-us/office/dev/add-ins/visio)
        *   [Word](https://learn.microsoft.com/en-us/office/dev/add-ins/word)

    *   Resources
        *   [Office Dev Center](https://developer.microsoft.com/office)
        *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/office-add-ins/)
        *   [Samples](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Samples,Office%20Add-ins)
        *   [Tools](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Tools,Office%20Add-ins)
        *   [Videos](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Videos,Podcasts,Office%20Add-ins)
        *   [Community Calls](https://aka.ms/M365DevCalls)
        *   [Developer Program](https://aka.ms/m365devprogram)
        *   [Support](https://developer.microsoft.com/office#officecommunity)
        *   [All Resources](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Office)

[Free account](https://aka.ms/m365devprogram)

Version Word JavaScript API Preview
*   Common JavaScript API
    *   [Preview](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=common-js-preview)
    *   [Release](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=common-js)

*   Excel JavaScript API
    *   [Preview](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-preview)
    *   [Online only](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-online)
    *   [1.1 Desktop only](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-desktop-1.1)
    *   [1.20](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-1.20)
    *   [1.19](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-1.19)
    *   [1.18](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-1.18)
    *   [1.17](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-1.17)
    *   [1.16](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-1.16)
    *   [1.15](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-1.15)
    *   [1.14](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-1.14)
    *   [1.13](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-1.13)
    *   [1.12](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-1.12)
    *   [1.11](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-1.11)
    *   [1.10](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-1.10)
    *   [1.9](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-1.9)
    *   [1.8](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-1.8)
    *   [1.7](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-1.7)
    *   [1.6](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-1.6)
    *   [1.5](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-1.5)
    *   [1.4](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-1.4)
    *   [1.3](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-1.3)
    *   [1.2](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-1.2)
    *   [1.1](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=excel-js-1.1)

*   [OneNote JavaScript API 1.1](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=onenote-js-1.1)
*   Outlook JavaScript API
    *   [Preview](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=outlook-js-preview)
    *   [1.15](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=outlook-js-1.15)
    *   [1.14](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=outlook-js-1.14)
    *   [1.13](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=outlook-js-1.13)
    *   [1.12](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=outlook-js-1.12)
    *   [1.11](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=outlook-js-1.11)
    *   [1.10](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=outlook-js-1.10)
    *   [1.9](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=outlook-js-1.9)
    *   [1.8](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=outlook-js-1.8)
    *   [1.7](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=outlook-js-1.7)
    *   [1.6](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=outlook-js-1.6)
    *   [1.5](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=outlook-js-1.5)
    *   [1.4](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=outlook-js-1.4)
    *   [1.3](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=outlook-js-1.3)
    *   [1.2](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=outlook-js-1.2)
    *   [1.1](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=outlook-js-1.1)

*   PowerPoint JavaScript API
    *   [Preview](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=powerpoint-js-preview)
    *   [1.10](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=powerpoint-js-1.10)
    *   [1.9](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=powerpoint-js-1.9)
    *   [1.8](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=powerpoint-js-1.8)
    *   [1.7](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=powerpoint-js-1.7)
    *   [1.6](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=powerpoint-js-1.6)
    *   [1.5](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=powerpoint-js-1.5)
    *   [1.4](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=powerpoint-js-1.4)
    *   [1.3](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=powerpoint-js-1.3)
    *   [1.2](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=powerpoint-js-1.2)
    *   [1.1](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=powerpoint-js-1.1)

*   [Visio JavaScript API 1.1](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=visio-js-1.1)
*   Word JavaScript API
    *   [Preview](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=word-js-preview)
    *   [Online only](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=word-js-online)
    *   [1.4 Desktop only](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=word-js-desktop-1.4)
    *   [1.3 Desktop only](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=word-js-desktop-1.3)
    *   [1.2 Desktop only](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=word-js-desktop-1.2)
    *   [1.1 Desktop only](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=word-js-desktop-1.1)
    *   [1.5 Hidden Document](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=word-js-1.5-hidden-document)
    *   [1.4 Hidden Document](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=word-js-1.4-hidden-document)
    *   [1.3 Hidden Document](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=word-js-1.3-hidden-document)
    *   [1.9](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=word-js-1.9)
    *   [1.8](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=word-js-1.8)
    *   [1.7](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=word-js-1.7)
    *   [1.6](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=word-js-1.6)
    *   [1.5](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=word-js-1.5)
    *   [1.4](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=word-js-1.4)
    *   [1.3](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=word-js-1.3)
    *   [1.2](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=word-js-1.2)
    *   [1.1](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides?view=word-js-1.1)

Search 

 Suggestions will filter as you type 

*   [Office Add-ins Documentation](https://learn.microsoft.com/en-us/office/dev/add-ins/?view=word-js-preview)
*   [About Office Add-ins](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/office-add-ins?view=word-js-preview)
*   Get started
*   Development lifecycle
*   Excel
*   OneNote
*   Outlook
*   PowerPoint
*   Project
*   Visio
*   Word
*   Transition from VSTO and COM
*   Resources
*   API reference
*   Add-in only manifest reference
    *   [Add-in only manifest overview](https://learn.microsoft.com/en-us/javascript/api/manifest?view=word-js-preview)
    *   [AllowSnapshot](https://learn.microsoft.com/en-us/javascript/api/manifest/allowsnapshot?view=word-js-preview)
    *   [AlternateId](https://learn.microsoft.com/en-us/javascript/api/manifest/alternateid?view=word-js-preview)
    *   [AppDomain](https://learn.microsoft.com/en-us/javascript/api/manifest/appdomain?view=word-js-preview)
    *   [AppDomains](https://learn.microsoft.com/en-us/javascript/api/manifest/appdomains?view=word-js-preview)
    *   [CitationText](https://learn.microsoft.com/en-us/javascript/api/manifest/citationtext?view=word-js-preview)
    *   [DefaultLocale](https://learn.microsoft.com/en-us/javascript/api/manifest/defaultlocale?view=word-js-preview)
    *   [DefaultSettings](https://learn.microsoft.com/en-us/javascript/api/manifest/defaultsettings?view=word-js-preview)
    *   [Description](https://learn.microsoft.com/en-us/javascript/api/manifest/description?view=word-js-preview)
    *   [DesktopSettings](https://learn.microsoft.com/en-us/javascript/api/manifest/desktopsettings?view=word-js-preview)
    *   [Dictionary](https://learn.microsoft.com/en-us/javascript/api/manifest/dictionary?view=word-js-preview)
    *   [DictionaryHomePage](https://learn.microsoft.com/en-us/javascript/api/manifest/dictionaryhomepage?view=word-js-preview)
    *   [DisableEntityHighlighting](https://learn.microsoft.com/en-us/javascript/api/manifest/disableentityhighlighting?view=word-js-preview)
    *   [DisplayName](https://learn.microsoft.com/en-us/javascript/api/manifest/displayname?view=word-js-preview)
    *   [ExtendedOverrides](https://learn.microsoft.com/en-us/javascript/api/manifest/extendedoverrides?view=word-js-preview)
    *   [FileName](https://learn.microsoft.com/en-us/javascript/api/manifest/filename?view=word-js-preview)
    *   [Form](https://learn.microsoft.com/en-us/javascript/api/manifest/form?view=word-js-preview)
    *   [FormSettings](https://learn.microsoft.com/en-us/javascript/api/manifest/formsettings?view=word-js-preview)
    *   [HighResolutionIconUrl](https://learn.microsoft.com/en-us/javascript/api/manifest/highresolutioniconurl?view=word-js-preview)
    *   [Host](https://learn.microsoft.com/en-us/javascript/api/manifest/host?view=word-js-preview)
    *   [Hosts](https://learn.microsoft.com/en-us/javascript/api/manifest/hosts?view=word-js-preview)
    *   [IconUrl](https://learn.microsoft.com/en-us/javascript/api/manifest/iconurl?view=word-js-preview)
    *   [Id](https://learn.microsoft.com/en-us/javascript/api/manifest/id?view=word-js-preview)
    *   [Metadata](https://learn.microsoft.com/en-us/javascript/api/manifest/metadata?view=word-js-preview)
    *   [Method](https://learn.microsoft.com/en-us/javascript/api/manifest/method?view=word-js-preview)
    *   [Methods](https://learn.microsoft.com/en-us/javascript/api/manifest/methods?view=word-js-preview)
    *   [Namespace](https://learn.microsoft.com/en-us/javascript/api/manifest/namespace?view=word-js-preview)
    *   [OfficeApp](https://learn.microsoft.com/en-us/javascript/api/manifest/officeapp?view=word-js-preview)
    *   [Override](https://learn.microsoft.com/en-us/javascript/api/manifest/override?view=word-js-preview)
    *   [Permissions](https://learn.microsoft.com/en-us/javascript/api/manifest/permissions?view=word-js-preview)
    *   [PhoneSettings](https://learn.microsoft.com/en-us/javascript/api/manifest/phonesettings?view=word-js-preview)
    *   [ProgId](https://learn.microsoft.com/en-us/javascript/api/manifest/progid?view=word-js-preview)
    *   [ProviderName](https://learn.microsoft.com/en-us/javascript/api/manifest/providername?view=word-js-preview)
    *   [QueryUri](https://learn.microsoft.com/en-us/javascript/api/manifest/queryuri?view=word-js-preview)
    *   [RequestedHeight](https://learn.microsoft.com/en-us/javascript/api/manifest/requestedheight?view=word-js-preview)
    *   [RequestedWidth](https://learn.microsoft.com/en-us/javascript/api/manifest/requestedwidth?view=word-js-preview)
    *   [Requirements](https://learn.microsoft.com/en-us/javascript/api/manifest/requirements?view=word-js-preview)
    *   [Rule](https://learn.microsoft.com/en-us/javascript/api/manifest/rule?view=word-js-preview)
    *   [Set](https://learn.microsoft.com/en-us/javascript/api/manifest/set?view=word-js-preview)
    *   [Sets](https://learn.microsoft.com/en-us/javascript/api/manifest/sets?view=word-js-preview)
    *   [SourceLocation](https://learn.microsoft.com/en-us/javascript/api/manifest/sourcelocation?view=word-js-preview)
    *   [SupportUrl](https://learn.microsoft.com/en-us/javascript/api/manifest/supporturl?view=word-js-preview)
    *   [TabletSettings](https://learn.microsoft.com/en-us/javascript/api/manifest/tabletsettings?view=word-js-preview)
    *   [TargetDialect](https://learn.microsoft.com/en-us/javascript/api/manifest/targetdialect?view=word-js-preview)
    *   [TargetDialects](https://learn.microsoft.com/en-us/javascript/api/manifest/targetdialects?view=word-js-preview)
    *   [Tokens](https://learn.microsoft.com/en-us/javascript/api/manifest/tokens?view=word-js-preview)
    *   [Token](https://learn.microsoft.com/en-us/javascript/api/manifest/token?view=word-js-preview)
    *   [Type](https://learn.microsoft.com/en-us/javascript/api/manifest/type?view=word-js-preview)
    *   [Version](https://learn.microsoft.com/en-us/javascript/api/manifest/version?view=word-js-preview)
    *   VersionOverrides
        *   [VersionOverrides Overview](https://learn.microsoft.com/en-us/javascript/api/manifest/versionoverrides?view=word-js-preview)
        *   [VersionOverrides 1.0 TaskPane](https://learn.microsoft.com/en-us/javascript/api/manifest/versionoverrides-1-0-taskpane?view=word-js-preview)
        *   [VersionOverrides 1.0 Content](https://learn.microsoft.com/en-us/javascript/api/manifest/versionoverrides-1-0-content?view=word-js-preview)
        *   [VersionOverrides 1.0 Mail](https://learn.microsoft.com/en-us/javascript/api/manifest/versionoverrides-1-0-mail?view=word-js-preview)
        *   [VersionOverrides 1.1 Mail](https://learn.microsoft.com/en-us/javascript/api/manifest/versionoverrides-1-1-mail?view=word-js-preview)
        *   [Action](https://learn.microsoft.com/en-us/javascript/api/manifest/action?view=word-js-preview)
        *   [AllFormFactors](https://learn.microsoft.com/en-us/javascript/api/manifest/allformfactors?view=word-js-preview)
        *   [CommandSurface](https://learn.microsoft.com/en-us/javascript/api/manifest/commandsurface?view=word-js-preview)
        *   [Control](https://learn.microsoft.com/en-us/javascript/api/manifest/control?view=word-js-preview)
        *   [Control (Button)](https://learn.microsoft.com/en-us/javascript/api/manifest/control-button?view=word-js-preview)
        *   [Control (Menu)](https://learn.microsoft.com/en-us/javascript/api/manifest/control-menu?view=word-js-preview)
        *   [Control (MobileButton)](https://learn.microsoft.com/en-us/javascript/api/manifest/control-mobilebutton?view=word-js-preview)
        *   [CustomTab](https://learn.microsoft.com/en-us/javascript/api/manifest/customtab?view=word-js-preview)
        *   [DesktopFormFactor](https://learn.microsoft.com/en-us/javascript/api/manifest/desktopformfactor?view=word-js-preview)
        *   [Enabled](https://learn.microsoft.com/en-us/javascript/api/manifest/enabled?view=word-js-preview)
        *   [EquivalentAddin](https://learn.microsoft.com/en-us/javascript/api/manifest/equivalentaddin?view=word-js-preview)
        *   [EquivalentAddins](https://learn.microsoft.com/en-us/javascript/api/manifest/equivalentaddins?view=word-js-preview)
        *   [Event](https://learn.microsoft.com/en-us/javascript/api/manifest/event?view=word-js-preview)
        *   [ExtendedPermission](https://learn.microsoft.com/en-us/javascript/api/manifest/extendedpermission?view=word-js-preview)
        *   [ExtendedPermissions](https://learn.microsoft.com/en-us/javascript/api/manifest/extendedpermissions?view=word-js-preview)
        *   [ExtensionPoint](https://learn.microsoft.com/en-us/javascript/api/manifest/extensionpoint?view=word-js-preview)
        *   [FunctionFile](https://learn.microsoft.com/en-us/javascript/api/manifest/functionfile?view=word-js-preview)
        *   [GetStarted](https://learn.microsoft.com/en-us/javascript/api/manifest/getstarted?view=word-js-preview)
        *   [Group](https://learn.microsoft.com/en-us/javascript/api/manifest/group?view=word-js-preview)
        *   [Host](https://learn.microsoft.com/en-us/javascript/api/manifest/host?view=word-js-preview)
        *   [Hosts](https://learn.microsoft.com/en-us/javascript/api/manifest/hosts?view=word-js-preview)
        *   [Icon](https://learn.microsoft.com/en-us/javascript/api/manifest/icon?view=word-js-preview)
        *   [Image](https://learn.microsoft.com/en-us/javascript/api/manifest/image?view=word-js-preview)
        *   [Images](https://learn.microsoft.com/en-us/javascript/api/manifest/images?view=word-js-preview)
        *   [Item](https://learn.microsoft.com/en-us/javascript/api/manifest/item?view=word-js-preview)
        *   [Items](https://learn.microsoft.com/en-us/javascript/api/manifest/items?view=word-js-preview)
        *   [LaunchEvent](https://learn.microsoft.com/en-us/javascript/api/manifest/launchevent?view=word-js-preview)
        *   [LaunchEvents](https://learn.microsoft.com/en-us/javascript/api/manifest/launchevents?view=word-js-preview)
        *   [LongStrings](https://learn.microsoft.com/en-us/javascript/api/manifest/longstrings?view=word-js-preview)
        *   [MessageAttachment](https://learn.microsoft.com/en-us/javascript/api/manifest/messageattachment?view=word-js-preview)
        *   [MessageAttachments](https://learn.microsoft.com/en-us/javascript/api/manifest/messageattachments?view=word-js-preview)
        *   [MobileFormFactor](https://learn.microsoft.com/en-us/javascript/api/manifest/mobileformfactor?view=word-js-preview)
        *   [MoreInfo](https://learn.microsoft.com/en-us/javascript/api/manifest/moreinfo?view=word-js-preview)
        *   [OfficeMenu](https://learn.microsoft.com/en-us/javascript/api/manifest/officemenu?view=word-js-preview)
        *   [OfficeTab](https://learn.microsoft.com/en-us/javascript/api/manifest/officetab?view=word-js-preview)
        *   [Override](https://learn.microsoft.com/en-us/javascript/api/manifest/override?view=word-js-preview)
        *   [OverriddenByRibbonApi](https://learn.microsoft.com/en-us/javascript/api/manifest/overriddenbyribbonapi?view=word-js-preview)
        *   [Page](https://learn.microsoft.com/en-us/javascript/api/manifest/page?view=word-js-preview)
        *   [PreProcessingDialog](https://learn.microsoft.com/en-us/javascript/api/manifest/preprocessingdialog?view=word-js-preview)
        *   [ReportPhishingCustomization](https://learn.microsoft.com/en-us/javascript/api/manifest/reportphishingcustomization?view=word-js-preview)
        *   [ReportingOptions](https://learn.microsoft.com/en-us/javascript/api/manifest/reportingoptions?view=word-js-preview)
        *   [Resources](https://learn.microsoft.com/en-us/javascript/api/manifest/resources?view=word-js-preview)
        *   [Runtime](https://learn.microsoft.com/en-us/javascript/api/manifest/runtime?view=word-js-preview)
        *   [Runtimes](https://learn.microsoft.com/en-us/javascript/api/manifest/runtimes?view=word-js-preview)
        *   [Scopes](https://learn.microsoft.com/en-us/javascript/api/manifest/scopes?view=word-js-preview)
        *   [Script](https://learn.microsoft.com/en-us/javascript/api/manifest/script?view=word-js-preview)
        *   [ShortStrings](https://learn.microsoft.com/en-us/javascript/api/manifest/shortstrings?view=word-js-preview)
        *   [SourceLocation (version overrides)](https://learn.microsoft.com/en-us/javascript/api/manifest/customfunctionssourcelocation?view=word-js-preview)
        *   [String](https://learn.microsoft.com/en-us/javascript/api/manifest/string?view=word-js-preview)
        *   [Supertip](https://learn.microsoft.com/en-us/javascript/api/manifest/supertip?view=word-js-preview)
        *   [SupportsSharedFolders](https://learn.microsoft.com/en-us/javascript/api/manifest/supportssharedfolders?view=word-js-preview)
        *   [Url](https://learn.microsoft.com/en-us/javascript/api/manifest/url?view=word-js-preview)
        *   [Urls](https://learn.microsoft.com/en-us/javascript/api/manifest/urls?view=word-js-preview)
        *   [WebApplicationInfo](https://learn.microsoft.com/en-us/javascript/api/manifest/webapplicationinfo?view=word-js-preview)

*   Requirement sets

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/?view=word-js-preview)
2.   [Add-in only manifest reference](https://learn.microsoft.com/en-us/javascript/api/manifest?view=word-js-preview)

1.   [Learn](https://learn.microsoft.com/en-us/?view=word-js-preview)
2.   [Add-in only manifest reference](https://learn.microsoft.com/en-us/javascript/api/manifest?view=word-js-preview)

Ask Learn Ask Learn Focus mode

Table of contents[Read in English](https://learn.microsoft.com/en-us/javascript/api/manifest/versionoverrides?view=word-js-preview)Add to Collections Add to plan[Edit](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides)

* * *

#### Share via

[Facebook](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fjavascript%2Fapi%2Fmanifest%2Fversionoverrides%3Fview%3Dword-js-preview%26WT.mc_id%3Dfacebook)[x.com](https://twitter.com/intent/tweet?original_referer=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fjavascript%2Fapi%2Fmanifest%2Fversionoverrides%3Fview%3Dword-js-preview%26WT.mc_id%3Dtwitter&tw_p=tweetbutton&url=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fjavascript%2Fapi%2Fmanifest%2Fversionoverrides%3Fview%3Dword-js-preview%26WT.mc_id%3Dtwitter)[LinkedIn](https://www.linkedin.com/feed/?shareActive=true&text=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fjavascript%2Fapi%2Fmanifest%2Fversionoverrides%3Fview%3Dword-js-preview%26WT.mc_id%3Dlinkedin)[Email](mailto:?subject=%5BShared%20Article%5D%20VersionOverrides%20element%20in%20the%20manifest%20file%20-%20Office%20Add-ins%20%7C%20Microsoft%20Learn&body=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fjavascript%2Fapi%2Fmanifest%2Fversionoverrides%3Fview%3Dword-js-preview%26WT.mc_id%3Demail)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides#) or [changing directories](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides).

VersionOverrides element
========================

Feedback

 Summarize this article for me 

In this article
---------------

1.   [Attributes](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides#attributes)
2.   [Variant schemas](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides#variant-schemas)

This element contains information for features that aren't supported in the base manifest. Its child markup may override some of the markup in the base manifest (or in a parent **<VersionOverrides>**). **<VersionOverrides>** is a child element of either the root [OfficeApp](https://learn.microsoft.com/en-us/javascript/api/manifest/officeapp?view=word-js-preview) element in the manifest or a parent **<VersionOverrides>** element. This element is supported in manifest schema v1.1 and later but is defined in separate VersionOverrides schemas.

For more information, see [Version overrides in the add-in only manifest](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/xml-manifest-overview#version-overrides-in-the-manifest).

[](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides#attributes)
Attributes
----------

Expand table

| Attribute | Required | Description |
| --- | --- | --- |
| **xmlns** | Yes | The VersionOverrides schema namespace. The allowed values vary depending on this **<VersionOverrides>** element's **xsi:type** value and the **xsi:type** value of the parent **<OfficeApp>** element. See [Namespace values](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides#namespace-values) below. |
| **xsi:type** | Yes | The schema version. At this time, the only valid values are `VersionOverridesV1_0` and `VersionOverridesV1_1`. |

[](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides#namespace-values)
### Namespace values

The following lists the required value of the **xmlns** attribute depending on the **xsi:type** value of the root **<OfficeApp>** element.

*   **TaskPaneApp** supports only version 1.0 of VersionOverrides, and the **xmlns** must be `http://schemas.microsoft.com/office/taskpaneappversionoverrides`.
*   **ContentApp** supports only version 1.0 of VersionOverrides, and the **xmlns** must be `http://schemas.microsoft.com/office/contentappversionoverrides`.
*   **MailApp** supports versions 1.0 and 1.1 of VersionOverrides, so the value of **xmlns** varies depending on this **<VersionOverrides>** element's **xsi:type** value: 
    *   When **xsi:type** is `VersionOverridesV1_0`, **xmlns** must be `http://schemas.microsoft.com/office/mailappversionoverrides`.
    *   When **xsi:type** is `VersionOverridesV1_1`, **xmlns** must be `http://schemas.microsoft.com/office/mailappversionoverrides/1.1`.

Note

Currently only Outlook 2016 or later supports the VersionOverrides v1.1 schema and the `VersionOverridesV1_1` type.

[](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides#variant-schemas)
Variant schemas
---------------

There is a different schema for each of the possible **xmlns** values, so each has a separate reference page.

*   [VersionOverrides 1.0 TaskPane](https://learn.microsoft.com/en-us/javascript/api/manifest/versionoverrides-1-0-taskpane?view=word-js-preview)
*   [VersionOverrides 1.0 Content](https://learn.microsoft.com/en-us/javascript/api/manifest/versionoverrides-1-0-content?view=word-js-preview)
*   [VersionOverrides 1.0 Mail](https://learn.microsoft.com/en-us/javascript/api/manifest/versionoverrides-1-0-mail?view=word-js-preview)
*   [VersionOverrides 1.1 Mail](https://learn.microsoft.com/en-us/javascript/api/manifest/versionoverrides-1-1-mail?view=word-js-preview)

 Collaborate with us on GitHub 

 The source for this content can be found on GitHub, where you can also create and review issues and pull requests. For more information, see [our contributor guide](https://github.com/OfficeDev/office-js-docs-reference/blob/main/Contributing.md). 

Office Add-ins feedback

Office Add-ins is an open source project. Select a link to provide feedback:

[Open a documentation issue](https://github.com/OfficeDev/office-js-docs-reference/issues/new?template=3_customer-feedback.yml&pageUrl=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fjavascript%2Fapi%2Fmanifest%2Fversionoverrides%3Fview%3Dword-js-preview&pageQueryParams=%3Fview%3Dword-js-preview&contentSourceUrl=https%3A%2F%2Fgithub.com%2FOfficeDev%2Foffice-js-docs-reference%2Fblob%2Flive%2Fdocs%2Fmanifest%2Fversionoverrides.md&documentVersionIndependentId=635e29f7-06dd-ad34-2907-b39e8280a6d5&platformId=e7d3f6a8-5e18-d389-aa00-9679de944f0a&feedback=%0A%0A%5BEnter+feedback+here%5D%0A&author=%40o365devx&metadata=*+ID%3A+502014ce-1d48-8db3-5e08-60125a675b94%0A*+PlatformId%3A+e7d3f6a8-5e18-d389-aa00-9679de944f0a+%0A*+Service%3A+**microsoft-365**%0A*+Sub-service%3A+**add-ins**)[Provide product feedback](https://learn.microsoft.com/answers/tags/321/office-development)

* * *

Feedback
--------

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

* * *

Additional resources
--------------------

* * *

*   Last updated on 08/05/2024

In this article
---------------

1.   [Attributes](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides#attributes)
2.   [Variant schemas](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides#variant-schemas)

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

Ask Learn
---------

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/manifest/versionoverrides#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fjavascript%2Fapi%2Fmanifest%2Fversionoverrides%3Fview%3Dword-js-preview)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/commands
---
Title: 404 - Content not found

URL Source: https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/commands

Warning: Target URL returned error 404: Not Found

Markdown Content:
404 - Content not found
===============

[Skip to main content](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/commands#main)

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/commands#)

![Image 1](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/commands)

![Image 2](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/commands)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/commands#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/commands#)

![Image 3](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/commands)

![Image 4](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/commands)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/commands#)

![Image 5](https://learn.microsoft.com/en-us/media/learn/not-found/learn-not-found-dark-mode.png?branch=main)![Image 6](https://learn.microsoft.com/en-us/media/learn/not-found/learn-not-found-light-mode.png?branch=main)

404 - Page not found
====================

We couldn't find this page. You can try [signing in](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/commands#), or choosing from the relevant [search results](https://learn.microsoft.com/en-us/search/index?search=office%20dev%20add%20ins%20outlook%20commands) below:

We couldn't find this page. You can try [changing directories](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/commands#), or choosing from the relevant [search results](https://learn.microsoft.com/en-us/search/index?search=office%20dev%20add%20ins%20outlook%20commands) below:

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Foffice%2Fdev%2Fadd-ins%2Foutlook%2Fcommands)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/module-extension-outlook-add-ins
---
Title: 404 - Content not found

URL Source: https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/module-extension-outlook-add-ins

Warning: Target URL returned error 404: Not Found

Markdown Content:
404 - Content not found
===============

[Skip to main content](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/module-extension-outlook-add-ins#main)

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/module-extension-outlook-add-ins#)

![Image 1](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/module-extension-outlook-add-ins)

![Image 2](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/module-extension-outlook-add-ins)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/module-extension-outlook-add-ins#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/module-extension-outlook-add-ins#)

![Image 3](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/module-extension-outlook-add-ins)

![Image 4](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/module-extension-outlook-add-ins)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/module-extension-outlook-add-ins#)

![Image 5](https://learn.microsoft.com/en-us/media/learn/not-found/learn-not-found-dark-mode.png?branch=main)![Image 6](https://learn.microsoft.com/en-us/media/learn/not-found/learn-not-found-light-mode.png?branch=main)

404 - Page not found
====================

We couldn't find this page. You can try [signing in](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/module-extension-outlook-add-ins#), or choosing from the relevant [search results](https://learn.microsoft.com/en-us/search/index?search=office%20dev%20add%20ins%20outlook%20module%20extension%20outlook%20add%20ins) below:

We couldn't find this page. You can try [changing directories](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/module-extension-outlook-add-ins#), or choosing from the relevant [search results](https://learn.microsoft.com/en-us/search/index?search=office%20dev%20add%20ins%20outlook%20module%20extension%20outlook%20add%20ins) below:

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Foffice%2Fdev%2Fadd-ins%2Foutlook%2Fmodule-extension-outlook-add-ins)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/office/dev/add-ins/testing/sideload-outlook-add-ins-for-testing
---
Title: 404 - Content not found

URL Source: https://learn.microsoft.com/en-us/office/dev/add-ins/testing/sideload-outlook-add-ins-for-testing

Warning: Target URL returned error 404: Not Found

Markdown Content:
404 - Content not found
===============

[Skip to main content](https://learn.microsoft.com/en-us/office/dev/add-ins/testing/sideload-outlook-add-ins-for-testing#main)

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/office/dev/add-ins/testing/sideload-outlook-add-ins-for-testing#)

![Image 1](https://learn.microsoft.com/en-us/office/dev/add-ins/testing/sideload-outlook-add-ins-for-testing)

![Image 2](https://learn.microsoft.com/en-us/office/dev/add-ins/testing/sideload-outlook-add-ins-for-testing)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/office/dev/add-ins/testing/sideload-outlook-add-ins-for-testing#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/office/dev/add-ins/testing/sideload-outlook-add-ins-for-testing#)

![Image 3](https://learn.microsoft.com/en-us/office/dev/add-ins/testing/sideload-outlook-add-ins-for-testing)

![Image 4](https://learn.microsoft.com/en-us/office/dev/add-ins/testing/sideload-outlook-add-ins-for-testing)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/office/dev/add-ins/testing/sideload-outlook-add-ins-for-testing#)

![Image 5](https://learn.microsoft.com/en-us/media/learn/not-found/learn-not-found-dark-mode.png?branch=main)![Image 6](https://learn.microsoft.com/en-us/media/learn/not-found/learn-not-found-light-mode.png?branch=main)

404 - Page not found
====================

We couldn't find this page. You can try [signing in](https://learn.microsoft.com/en-us/office/dev/add-ins/testing/sideload-outlook-add-ins-for-testing#), or choosing from the relevant [search results](https://learn.microsoft.com/en-us/search/index?search=office%20dev%20add%20ins%20testing%20sideload%20outlook%20add%20ins%20for%20testing) below:

We couldn't find this page. You can try [changing directories](https://learn.microsoft.com/en-us/office/dev/add-ins/testing/sideload-outlook-add-ins-for-testing#), or choosing from the relevant [search results](https://learn.microsoft.com/en-us/search/index?search=office%20dev%20add%20ins%20testing%20sideload%20outlook%20add%20ins%20for%20testing) below:

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Foffice%2Fdev%2Fadd-ins%2Ftesting%2Fsideload-outlook-add-ins-for-testing)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/azure/devops/integrate/concepts/service-hooks?view=azure-devops
---
Title: Integrate with Service Hooks - Azure DevOps

URL Source: https://learn.microsoft.com/en-us/azure/devops/integrate/concepts/service-hooks?view=azure-devops

Markdown Content:
**Azure DevOps Services | Azure DevOps Server | Azure DevOps Server 2022**

You can use service hooks to run tasks on other services when events happen in your Azure DevOps project.

For example, you can use a service hook to automatically create a card in Trello when a work item gets created in Azure DevOps. Or you can automatically send a push notification to your team's mobile devices when a build fails. You can also use service hooks in custom apps and services as a more efficient way to drive activities when events happen in your projects.

Service hook **publishers** define a set of _events_ that you can subscribe to. **Subscriptions** listen for these events and define **actions** to take based on events.

Subscriptions also target **consumers**, which are external services that can run their own actions when events occur.

![Image 1: Diagram with an arrow labeled Event from a publisher box to a subscription box, and arrows from the subscription box to consumer and actions boxes.](https://learn.microsoft.com/en-us/azure/devops/service-hooks/media/service-hooks.png?view=azure-devops)

Note

To use service hooks, you must allow specific IP address ranges for inbound connections to service endpoints. A service endpoint is a set of properties provided to a service hook. For more information, see [IP addresses and range restrictions](https://learn.microsoft.com/en-us/azure/devops/organizations/security/allow-list-ip-url?view=azure-devops#range-restrictions).

The following services are available as targets of service hooks. For more information about other apps and services that integrate with Azure DevOps, see the [Visual Studio Marketplace](https://marketplace.visualstudio.com/#AzureDevOpsServices).

| Service | Supported events | Supported actions | Subscription management |
| --- | --- | --- | --- |
| [Visual Studio App Center](https://learn.microsoft.com/en-us/appcenter/dashboard/bugtracker/) | Work item updated | Send a notification | In App Center |
| [AppVeyor](https://www.appveyor.com/docs/) | Code pushed | Trigger an AppVeyor build | In AppVeyor |
| [Azuqua](https://marketplace.visualstudio.com/items?itemName=ms-vsts.vss-services-azuqua) | All | Post an event to a flow language object (FLO) | In Azuqua |
| [Azure App Service](https://azure.microsoft.com/products/app-service) | Code pushed | Deploy a web app | In App Service |
| [Azure Service Bus](https://learn.microsoft.com/en-us/azure/devops/pipelines/tasks/reference/publish-to-azure-service-bus-v1) | All | Send a message to Azure Notification Hubs, a Service Bus queue, or a Service Bus topic | In Azure DevOps |
| [Azure Storage](https://learn.microsoft.com/en-us/azure/azure-functions/functions-integrate-storage-queue-output-binding) | All | Insert a message in a Storage queue | In Azure DevOps |
| [Bamboo](https://confluence.atlassian.com/bamboo/using-webhooks-1018270680.html) | Build completed, code pushed | Queue a build | In Azure DevOps |
| [Datadog](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/datadog?view=azure-devops) | All | Post an event in Datadog | In Azure DevOps |
| [Grafana](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/grafana?view=azure-devops) | Release deployment completed | Add an annotation to a Grafana database | In Azure DevOps |
| [Jenkins](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/jenkins?view=azure-devops) | Build completed, code pushed, PR merge attempted | Trigger a generic or Git build | In Azure DevOps |
| [Microsoft Teams](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/teams?view=azure-devops) | All | Post a message to a channel | In Teams |
| [MyGet](https://docs.myget.org/docs/reference/webhooks) | Build completed, code pushed | Publish a NuGet package to MyGet, trigger a MyGet build | In MyGet |
| [Office 365](https://learn.microsoft.com/en-us/office/office-365-management-api/office-365-management-activity-api-reference#start-a-subscription) | All | Post a message to a group | In Office 365 |
| [Slack](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/slack?view=azure-devops) | All | Post a message to a channel | In Azure DevOps |
| [Trello](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/trello?view=azure-devops) | All | Create a card or list | In Azure DevOps |
| [UserVoice](https://www.uservoice.com/) | Work item created, work item updated | Send a linked work item event | In UserVoice |
| [Webhooks](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops) | All | Post a request via HTTP | In Azure DevOps |
| [Workplace messaging apps](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/workplace-messaging-apps?view=azure-devops) | All | Send a notification | In workplace messaging apps |
| [Zapier](https://zapier.com/apps/webhook/integrations) | All | Send a notification | In Zapier |
| [Zendesk](https://learn.microsoft.com/en-us/azure/devops/service-hooks/consumers?view=azure-devops#zendesk) | Work item commented on | Create a private comment in a ticket | In Azure DevOps |

| Service | Supported events | Supported actions | Subscription management |
| --- | --- | --- | --- |
| [Azure Service Bus](https://learn.microsoft.com/en-us/azure/devops/pipelines/tasks/reference/publish-to-azure-service-bus-v1) | All | Send a message to Azure Notification Hubs, a Service Bus queue, or a Service Bus topic | In Azure DevOps |
| [Azure Storage](https://learn.microsoft.com/en-us/azure/azure-functions/functions-integrate-storage-queue-output-binding) | All | Insert a message in a Storage queue | In Azure DevOps |
| [Bamboo](https://confluence.atlassian.com/bamboo/using-webhooks-1018270680.html) | Build completed, code pushed | Queue a build | In Azure DevOps |
| [Datadog](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/datadog?view=azure-devops) | All | Post an event in Datadog | In Azure DevOps |
| [Grafana](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/grafana?view=azure-devops) | Release deployment completed | Add an annotation to a Grafana database | In Azure DevOps |
| [Jenkins](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/jenkins?view=azure-devops) | Build completed, code pushed, PR merge attempted | Trigger a generic or Git build | In Azure DevOps |
| [Microsoft Teams](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/teams?view=azure-devops) | All | Post a message to a channel | In Teams |
| [Office 365](https://learn.microsoft.com/en-us/office/office-365-management-api/office-365-management-activity-api-reference#start-a-subscription) | All | Post a message to a group | In Office 365 |
| [Slack](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/slack?view=azure-devops) | All | Post a message to a channel | In Azure DevOps |
| [Trello](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/trello?view=azure-devops) | All | Create a card or list | In Azure DevOps |
| [UserVoice](https://www.uservoice.com/) | Work item created, work item updated | Send a linked work item event | In UserVoice |
| [Webhooks](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops) | All | Post a request via HTTP | In Azure DevOps |
| [Zendesk](https://learn.microsoft.com/en-us/azure/devops/service-hooks/consumers?view=azure-devops#zendesk) | Work item commented on | Create a private comment in a ticket | In Azure DevOps |

To integrate one of these services with Azure DevOps, you create a subscription. In many cases, you also need to configure the target service. For detailed information, see the documentation for the service that you want to integrate.

1.   Go to your project, select **Project settings**, and then select **Service hooks**.

![Image 2: Screenshot that shows an Azure DevOps project. On the side, Project settings and Service hooks are highlighted.](https://learn.microsoft.com/en-us/azure/devops/service-hooks/media/azure-devops-service-hooks.png?view=azure-devops)

2.   Select **Create subscription**.

![Image 3: Screenshot of the Service Hooks page of an Azure DevOps project. The Create subscription button is highlighted.](https://learn.microsoft.com/en-us/azure/devops/service-hooks/media/azure-devops-create-subscription.png?view=azure-devops)

3.   Select the service that you want to integrate.

![Image 4: Screenshot of the Service dialog. Numerous services are listed, Trello is selected, and a description of Trello is visible.](https://learn.microsoft.com/en-us/azure/devops/service-hooks/media/select-service.png?view=azure-devops)

4.   Select the event to trigger on and any applicable filters.

![Image 5: Screenshot of the Trigger dialog. The Code pushed event is selected. Filters are set on a repository and a group.](https://learn.microsoft.com/en-us/azure/devops/service-hooks/media/trello-wizard-event.png?view=azure-devops)

5.   Select an action to run on the target service.

Note

The available actions depend on the type of event that you select. 
![Image 6: Screenshot of the Action dialog. Create a card is selected. Fields are available for specifying a token, a board, and other settings.](https://learn.microsoft.com/en-us/azure/devops/service-hooks/media/trello-wizard-action.png?view=azure-devops)

6.   To confirm the settings are correct, test the subscription and then finish the wizard.

![Image 7: Screenshot of the Test Notification window. In the Summary tab, a message about a push shows a status of Succeeded.](https://learn.microsoft.com/en-us/azure/devops/service-hooks/media/test-notification-summary.png?view=azure-devops)

![Image 8: Screenshot of the Test Notification window. The Request tab shows a POST request to Trello with information about a commit that was pushed.](https://learn.microsoft.com/en-us/azure/devops/service-hooks/media/test-notification-request.png?view=azure-devops)

A: You need the _Edit subscriptions_ and _View subscriptions_ permissions. By default, only project administrators have these permissions. To grant them to other users directly, you can use a [command-line tool](https://learn.microsoft.com/en-us/azure/devops/organizations/security/manage-tokens-namespaces?view=azure-devops) or the [Security](https://learn.microsoft.com/en-us/rest/api/azure/devops/security/) REST API.

To grant the _View_ permission to a group, see [Set View permission for a group in service hooks](https://learn.microsoft.com/en-us/azure/devops/service-hooks/view-permission?view=azure-devops).

A: A user who has the _Edit subscriptions_ and _View subscriptions_ permissions can:

*   See all subscriptions in the project.
*   See the notification history for all subscriptions in the project.
*   Create any type of service hook subscription in the project.

If the user sets up a subscription for a resource that they don't otherwise have permission to access, the subscription doesn't get triggered.

For example, suppose you create a subscription to send a notification when a work item in a specific area path gets updated. If you don't have access to the work items in that area path, the notifications don't get sent. However, if other users have access to the work items, you can see the notification history for subscriptions that alert them about updates.

A: Yes. For more information, see [Create a service hooks subscription programmatically](https://learn.microsoft.com/en-us/azure/devops/service-hooks/create-subscription?view=azure-devops).

A: Yes. You can revoke authorizations from your profile.

1.   Go to [https://visualstudio.microsoft.com](https://visualstudio.microsoft.com/). Select your profile photo, and then select **Visual Studio profile**.

Make sure you start from the Visual Studio site, [https://visualstudio.microsoft.com](https://visualstudio.microsoft.com/), when you manage authorizations. From that site, you can access the correct implementation of the authorizations management feature. Don't start from your organization (`https://dev.azure.com/{organization-name}`).

2.   Select **Manage authorizations**.

![Image 9: Screenshot of a Visual Studio profile page with contact information for a user. In the Authorizations section, Manage applications is highlighted.](https://learn.microsoft.com/en-us/azure/devops/service-hooks/media/profile-manage-applications.png?view=azure-devops)

3.   Revoke any authorizations you no longer want to allow.

![Image 10: Screenshot of the Authorizations dialog. A list of permissions is visible, and a Revoke link is highlighted.](https://learn.microsoft.com/en-us/azure/devops/service-hooks/media/authorizations.png?view=azure-devops)

A: Atlassian no longer supports HipChat. For more information, see [Atlassian Frequently Asked Questions](https://www.atlassian.com/partnerships/slack/faq#faq-3ccc5a61-711b-4ef2-9ca2-3a34b2ec143b).

*   [Troubleshoot service hooks](https://learn.microsoft.com/en-us/azure/devops/service-hooks/troubleshoot?view=azure-devops)
*   [Visual Studio Marketplace](https://marketplace.visualstudio.com/azuredevops)
*   [Billing overview](https://learn.microsoft.com/en-us/azure/devops/organizations/billing/overview?view=azure-devops)




# SOURCE: https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops
---
Title: Webhooks with Azure DevOps - Azure DevOps

URL Source: https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops

Markdown Content:
Webhooks with Azure DevOps - Azure DevOps | Microsoft Learn
===============

[Skip to main content](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops#main)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops#)

Microsoft Build 2026
--------------------

June 2-3, 2026

Go deep on real code and real systems in San Francisco and online

[Learn more](https://aka.ms/MSBuild_FY26_BN_MSLearn_Hero)

Dismiss alert

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops#)

![Image 8](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops)

![Image 9](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops#)

![Image 10](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops)

![Image 11](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops#)

[Azure DevOps](https://learn.microsoft.com/en-us/azure/devops)
*   Services
    *   [Azure Boards](https://learn.microsoft.com/en-us/azure/devops/boards/)
    *   [Azure Repos](https://learn.microsoft.com/en-us/azure/devops/repos/)
    *   [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines)
    *   [Azure Test plans](https://learn.microsoft.com/en-us/azure/devops/test/)
    *   [Azure Artifacts](https://learn.microsoft.com/en-us/azure/devops/artifacts/)
    *   [Azure DevOps Server](https://learn.microsoft.com/en-us/azure/devops/server/server/)
    *   [All services](https://learn.microsoft.com/en-us/azure/devops/)

*   Build and Deploy Apps
    *   [.NET Core](https://learn.microsoft.com/en-us/azure/devops/pipelines/ecosystems/dotnet-core)
    *   [JavaScript and Node.js](https://learn.microsoft.com/en-us/azure/devops/pipelines/ecosystems/javascript)
    *   [Azure Web Apps](https://learn.microsoft.com/en-us/azure/devops/pipelines/targets/webapp)
    *   [Kubernetes](https://learn.microsoft.com/en-us/azure/devops/pipelines/ecosystems/kubernetes/deploy)
    *   [Python](https://learn.microsoft.com/en-us/azure/devops/pipelines/ecosystems/python)
    *   [Azure SQL Database](https://learn.microsoft.com/en-us/azure/devops/pipelines/targets/azure-sqldb)
    *   [All app types](https://learn.microsoft.com/en-us/azure/devops/#build-and-deploy-your-apps)

*   Get Started
    *   [Get started with Azure DevOps](https://learn.microsoft.com/en-us/azure/devops/get-started/)
    *   [Web portal navigation](https://learn.microsoft.com/en-us/azure/devops/project/navigation/)
    *   [Dashboards, charts, reports, & widgets](https://learn.microsoft.com/en-us/azure/devops/report/dashboards/overview)
    *   [Create a wiki for your project](https://learn.microsoft.com/en-us/azure/devops/project/wiki/wiki-create-repo)
    *   [Azure Boards & GitHub](https://learn.microsoft.com/en-us/azure/devops/boards/github/connect-to-github)
    *   [Azure Pipelines & GitHub](https://learn.microsoft.com/en-us/azure/devops//pipelines/create-first-pipeline)

*   Tools and settings
    *   [Configure and customize](https://learn.microsoft.com/en-us/azure/devops/organizations/)
    *   [Security, access, and billing](https://learn.microsoft.com/en-us/azure/devops/organizations/security/about-security-identity)
    *   [Marketplace and extensibility](https://learn.microsoft.com/en-us/azure/devops/marketplace/overview)

*   Resources
    *   [Release Notes](https://learn.microsoft.com/en-us/azure/devops/release-notes)
    *   [Pricing](https://azure.microsoft.com/pricing/details/devops/azure-devops-services/)
    *   [Blog](https://blogs.msdn.microsoft.com/devops/)
    *   [Case Studies](https://azure.microsoft.com/case-studies/?term=devops)
    *   [Resource Center](https://learn.microsoft.com/en-us/azure/devops/learn)
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
    *   [Support](https://azure.microsoft.com/support/devops/)

*   More
    *   Services
        *   [Azure Boards](https://learn.microsoft.com/en-us/azure/devops/boards/)
        *   [Azure Repos](https://learn.microsoft.com/en-us/azure/devops/repos/)
        *   [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines)
        *   [Azure Test plans](https://learn.microsoft.com/en-us/azure/devops/test/)
        *   [Azure Artifacts](https://learn.microsoft.com/en-us/azure/devops/artifacts/)
        *   [Azure DevOps Server](https://learn.microsoft.com/en-us/azure/devops/server/server/)
        *   [All services](https://learn.microsoft.com/en-us/azure/devops/)

    *   Build and Deploy Apps
        *   [.NET Core](https://learn.microsoft.com/en-us/azure/devops/pipelines/ecosystems/dotnet-core)
        *   [JavaScript and Node.js](https://learn.microsoft.com/en-us/azure/devops/pipelines/ecosystems/javascript)
        *   [Azure Web Apps](https://learn.microsoft.com/en-us/azure/devops/pipelines/targets/webapp)
        *   [Kubernetes](https://learn.microsoft.com/en-us/azure/devops/pipelines/ecosystems/kubernetes/deploy)
        *   [Python](https://learn.microsoft.com/en-us/azure/devops/pipelines/ecosystems/python)
        *   [Azure SQL Database](https://learn.microsoft.com/en-us/azure/devops/pipelines/targets/azure-sqldb)
        *   [All app types](https://learn.microsoft.com/en-us/azure/devops/#build-and-deploy-your-apps)

    *   Get Started
        *   [Get started with Azure DevOps](https://learn.microsoft.com/en-us/azure/devops/get-started/)
        *   [Web portal navigation](https://learn.microsoft.com/en-us/azure/devops/project/navigation/)
        *   [Dashboards, charts, reports, & widgets](https://learn.microsoft.com/en-us/azure/devops/report/dashboards/overview)
        *   [Create a wiki for your project](https://learn.microsoft.com/en-us/azure/devops/project/wiki/wiki-create-repo)
        *   [Azure Boards & GitHub](https://learn.microsoft.com/en-us/azure/devops/boards/github/connect-to-github)
        *   [Azure Pipelines & GitHub](https://learn.microsoft.com/en-us/azure/devops//pipelines/create-first-pipeline)

    *   Tools and settings
        *   [Configure and customize](https://learn.microsoft.com/en-us/azure/devops/organizations/)
        *   [Security, access, and billing](https://learn.microsoft.com/en-us/azure/devops/organizations/security/about-security-identity)
        *   [Marketplace and extensibility](https://learn.microsoft.com/en-us/azure/devops/marketplace/overview)

    *   Resources
        *   [Release Notes](https://learn.microsoft.com/en-us/azure/devops/release-notes)
        *   [Pricing](https://azure.microsoft.com/pricing/details/devops/azure-devops-services/)
        *   [Blog](https://blogs.msdn.microsoft.com/devops/)
        *   [Case Studies](https://azure.microsoft.com/case-studies/?term=devops)
        *   [Resource Center](https://learn.microsoft.com/en-us/azure/devops/learn)
        *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
        *   [Support](https://azure.microsoft.com/support/devops/)

[Free Account](https://azure.microsoft.com/pricing/details/devops/azure-devops-services/)[Open Azure DevOps](https://go.microsoft.com/fwlink/?LinkId=2014676&githubsi=true&clcid=0x409&WebUserId=3BDE6FBA852669671E3561AF84FA68A9)

Version Azure DevOps Services
*   [Azure DevOps Services](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops)
*   [Azure DevOps Server](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops-server)
*   [Azure DevOps Server 2022](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops-2022)
*   [Previous versions](https://docs.microsoft.com/en-us/previous-versions/azure/devops/all/)

Search 

 Suggestions will filter as you type 

*   [Marketplace & extensibility](https://learn.microsoft.com/en-us/azure/devops/marketplace-extensibility/?view=azure-devops)
*   [Extensions overview](https://learn.microsoft.com/en-us/azure/devops/extend/overview?toc=%2Fazure%2Fdevops%2Fmarketplace-extensibility%2Ftoc.json&view=azure-devops)
*   [Authenticating with Azure DevOps](https://learn.microsoft.com/en-us/azure/devops/integrate/get-started/authentication/authentication-guidance?toc=%2Fazure%2Fdevops%2Fmarketplace-extensibility%2Ftoc.json&view=azure-devops)
*   Get started
*   Develop extensions
*   Integrate with Service Hooks
    *   [About service hooks](https://learn.microsoft.com/en-us/azure/devops/service-hooks/overview?toc=%2Fazure%2Fdevops%2Fmarketplace-extensibility%2Ftoc.json&view=azure-devops)
    *   Create a service hook
    *   [Webhooks](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?toc=%2Fazure%2Fdevops%2Fmarketplace-extensibility%2Ftoc.json&view=azure-devops)
    *   [Authorize other services](https://learn.microsoft.com/en-us/azure/devops/service-hooks/authorize?toc=%2Fazure%2Fdevops%2Fmarketplace-extensibility%2Ftoc.json&view=azure-devops)
    *   [Service hook consumers](https://learn.microsoft.com/en-us/azure/devops/service-hooks/consumers?toc=%2Fazure%2Fdevops%2Fmarketplace-extensibility%2Ftoc.json&view=azure-devops)
    *   [Service hook events](https://learn.microsoft.com/en-us/azure/devops/service-hooks/events?toc=%2Fazure%2Fdevops%2Fmarketplace-extensibility%2Ftoc.json&view=azure-devops)
    *   [Troubleshoot and FAQs](https://learn.microsoft.com/en-us/azure/devops/service-hooks/troubleshoot?toc=%2Fazure%2Fdevops%2Fmarketplace-extensibility%2Ftoc.json&view=azure-devops)

*   Microsoft Teams & Slack extensions
*   [Building Azure DevOps applications](https://learn.microsoft.com/en-us/azure/devops/integrate/?toc=%2Fazure%2Fdevops%2Fdev-resources%2Ftoc.json&view=azure-devops)
*   Reference
*   Resources
*   Marketplace extensions

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/?view=azure-devops)
2.   [Azure](https://learn.microsoft.com/en-us/azure/?view=azure-devops)
3.   [Azure DevOps](https://learn.microsoft.com/en-us/azure/devops/?view=azure-devops)

1.   [Learn](https://learn.microsoft.com/en-us/?view=azure-devops)
2.   [Azure](https://learn.microsoft.com/en-us/azure/?view=azure-devops)
3.   [Azure DevOps](https://learn.microsoft.com/en-us/azure/devops/?view=azure-devops)

Ask Learn Ask Learn Focus mode

Table of contents[Read in English](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops)Add to Collections Add to plan[Edit](https://github.com/MicrosoftDocs/azure-devops-docs/blob/main/docs/service-hooks/services/webhooks.md)

* * *

#### Share via

[Facebook](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fazure%2Fdevops%2Fservice-hooks%2Fservices%2Fwebhooks%3Fview%3Dazure-devops%26WT.mc_id%3Dfacebook)[x.com](https://twitter.com/intent/tweet?original_referer=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fazure%2Fdevops%2Fservice-hooks%2Fservices%2Fwebhooks%3Fview%3Dazure-devops%26WT.mc_id%3Dtwitter&tw_p=tweetbutton&url=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fazure%2Fdevops%2Fservice-hooks%2Fservices%2Fwebhooks%3Fview%3Dazure-devops%26WT.mc_id%3Dtwitter)[LinkedIn](https://www.linkedin.com/feed/?shareActive=true&text=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fazure%2Fdevops%2Fservice-hooks%2Fservices%2Fwebhooks%3Fview%3Dazure-devops%26WT.mc_id%3Dlinkedin)[Email](mailto:?subject=%5BShared%20Article%5D%20Webhooks%20with%20Azure%20DevOps%20-%20Azure%20DevOps%20%7C%20Microsoft%20Learn&body=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fazure%2Fdevops%2Fservice-hooks%2Fservices%2Fwebhooks%3Fview%3Dazure-devops%26WT.mc_id%3Demail)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops#) or [changing directories](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops).

Webhooks
========

Feedback

 Summarize this article for me 

In this article
---------------

1.   [Prerequisites](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops#prerequisites)
2.   [Send JSON representation to a service](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops#send-json-representation-to-a-service)
3.   [Related content](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops#related-content)

**Azure DevOps Services | Azure DevOps Server | Azure DevOps Server 2022**

This article describes webhooks and how to set them up for your Azure DevOps project. Webhooks provide a way to send a JSON representation of an Azure DevOps event to any service that has a public endpoint.

Note

Azure DevOps doesn't charge for setting up service hooks or integrating with external services. Refer to the specific service's site for pricing related to their services.

[](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops#prerequisites)
Prerequisites
-------------

Expand table

| Category | Requirements |
| --- | --- |
| **Permissions** | - Member of the [Project Collection Administrators group](https://learn.microsoft.com/en-us/azure/devops/organizations/security/look-up-project-collection-administrators?view=azure-devops). Organization owners are automatically members of this group. |
| **Project and service** | - A project in the organization - A service with a public HTTPS endpoint to which you want to send Azure DevOps events. |

Important

*   Use only HTTPS endpoints. HTTP has the potential to send private data, including authentication headers, unencrypted in the event payload. You must use HTTPS for basic authentication on a webhook.
*   If you're connecting to a service behind a virtual private network, ensure that Azure DevOps IP addresses are allowed for inbound connections. See [Inbound Connections](https://learn.microsoft.com/en-us/azure/devops/organizations/security/allow-list-ip-url?view=azure-devops).

[](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops#send-json-representation-to-a-service)
Send JSON representation to a service
-------------------------------------

1.   In your Azure DevOps project, go to **Project settings**>**Service hooks** at `https://<organization-name>/<project-name>/_settings/serviceHooks`.

![Image 12: Screenshot of the Service hooks choice in Project settings.](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/media/add-devops-service-hook-new-name.png?view=azure-devops)

2.   On the **Service Hooks** page, select the **+** icon or **Create subscription**.

![Image 13: Screenshot of selecting Create subscription on the Service Hooks page.](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/media/add-service-hook.png?view=azure-devops)

3.   On the **Service** screen, select **Web Hooks** and then select **Next**.

![Image 14: Screenshot of selecting Web Hooks on the Service page.](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/media/webhooks/configure-service.png?view=azure-devops)

4.   On the **Trigger** screen, select and configure the Azure DevOps event you want to trigger the webhook on, and then select **Next**. For more information about the JSON payloads posted by the Azure DevOps consumer, see [Service hooks events](https://learn.microsoft.com/en-us/azure/devops/service-hooks/events?view=azure-devops).

![Image 15: Screenshot of selecting and configuring the trigger event.](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/media/webhooks/configure-event.png?view=azure-devops)

5.   On the **Action** screen, configure the target **URL** and what to do when the event occurs. For more information about what to enter in **Resource details to send**, **Messages to send**, and **Detailed messages to send**, see [Resource details to send](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops#resource-details-to-send).

Note

Webhooks can't target localhost (loopback) or special range [IPv4](https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml)/[IPv6](https://www.iana.org/assignments/iana-ipv6-special-registry/iana-ipv6-special-registry.xhtml) addresses. 
6.   Select **Test** to test the service hook subscription.

![Image 16: Screenshot of configuring the Action dialog box.](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/media/webhooks/configure-action.png?view=azure-devops)

7.   When the test completes successfully, close the notification screen, and then select **Finish** on the **Action** screen.

![Image 17: Screenshot of test results for the service hook subscription](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/media/webhooks/test.png?view=azure-devops)

8.   Now the webhook is set up. Go to the target service to view the JSON representation.

![Image 18: Screenshot of viewing the JSON representation.](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/media/webhooks/request-bin.png?view=azure-devops)

Tip

You can also create a webhook programmatically. For more information, see [Create a service hook subscription programmatically](https://learn.microsoft.com/en-us/azure/devops/service-hooks/create-subscription?view=azure-devops).

[](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops#resource-details-to-send)
### Resource details to send

The **Resource details to send**, **Messages to send**, and **Detailed messages to send** settings in the **Action** pane control the size of the JSON payload to send. **Resource details to send** controls how much of the resource to send. The default is **All**, but you can also choose to send **Minimal**, which sends only key fields like URL and ID, or **None**.

**None** and **Minimal** are useful in scenarios where the caller doesn't need much or any information about the resource, because it relies on the message or detailed message itself. **None** and **Minimal** are also useful for security reasons. The caller must call back into Azure DevOps Services and go through normal security and permission checks to get more details about the resource.

The following sample JSON shows minimal details about the resource:

 JSON 

Copy

```json
{
       "eventType": "git.push",
       ...
       "messages": {
           "text": "...",
           "html": "...",
           "markdown": "..."
       },
       "detailedMessage": {
           "text": "...",
           "html": "...",
           "markdown": "..."
       },
       "resource": {
           "id": "...",
           "url": "https://...",
           "name": "...",
           "field1:": "..."
       }
   }
```

[](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops#related-content)
Related content
---------------

*   [Integrate with service hooks](https://learn.microsoft.com/en-us/azure/devops/service-hooks/overview?view=azure-devops)
*   [Service hooks events](https://learn.microsoft.com/en-us/azure/devops/service-hooks/events?view=azure-devops)
*   [Create a service hook subscription programmatically](https://learn.microsoft.com/en-us/azure/devops/service-hooks/create-subscription?view=azure-devops)

* * *

Feedback
--------

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

* * *

Additional resources
--------------------

* * *

*   Last updated on 10/27/2025

In this article
---------------

1.   [Prerequisites](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops#prerequisites)
2.   [Send JSON representation to a service](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops#send-json-representation-to-a-service)
3.   [Related content](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops#related-content)

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

Ask Learn
---------

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fazure%2Fdevops%2Fservice-hooks%2Fservices%2Fwebhooks%3Fview%3Dazure-devops)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1
---
Title: Work Items - Create - REST API (Azure DevOps Work Item Tracking)

URL Source: https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1

Markdown Content:
In this article
---------------

1.   [URI Parameters](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1#uri-parameters)
2.   [Request Body](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1#request-body)
3.   [Responses](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1#response)
4.   [Security](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1#security)
5.   [Examples](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1#examples)
6.   [Definitions](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1#definitions)

Creates a single work item.

`POST https://dev.azure.com/{organization}/{project}/_apis/wit/workitems/${type}?api-version=7.1`

With optional parameters:

`POST https://dev.azure.com/{organization}/{project}/_apis/wit/workitems/${type}?validateOnly={validateOnly}&bypassRules={bypassRules}&suppressNotifications={suppressNotifications}&$expand={$expand}&api-version=7.1`

| Name | In | Required | Type | Description |
| --- | --- | --- | --- | --- |
| organization | path | True | string | The name of the Azure DevOps organization. |
| project | path | True | string | Project ID or project name |
| type | path | True | string | The work item type of the work item to create |
| api-version | query | True | string | Version of the API to use. This should be set to '7.1' to use this version of the api. |
| $expand | query |  | [Work Item Expand](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1#workitemexpand) | The expand parameters for work item attributes. Possible options are { None, Relations, Fields, Links, All }. |
| bypass Rules | query |  | boolean | Do not enforce the work item type rules on this update |
| suppress Notifications | query |  | boolean | Do not fire any notifications for this change |
| validate Only | query |  | boolean | Indicate if you only want to validate the changes without saving the work item |

Media Types: "application/json-patch+json"

| Name | Type | Description |
| --- | --- | --- |
| from | string | The path to copy from for the Move/Copy operation. |
| op | [Operation](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1#operation) | The patch operation |
| path | string | The path for the operation. In the case of an array, a zero based index can be used to specify the position in the array (e.g. /biscuits/0/name). The "-" character can be used instead of an index to insert at the end of the array (e.g. /biscuits/-). |
| value | object | The value for the operation. This is either a primitive or a JToken. |

| Name | Type | Description |
| --- | --- | --- |
| 200 OK | [Work Item](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1#workitem) | successful operation |

Type:  oauth2

Flow:  accessCode

Authorization URL:  https://app.vssps.visualstudio.com/oauth2/authorize&response_type=Assertion

Token URL:  https://app.vssps.visualstudio.com/oauth2/token?client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer

| Name | Description |
| --- | --- |
| vso.work_write | Grants the ability to read, create, and update work items and queries, update board metadata, read area and iterations paths other work item tracking related metadata, execute queries, and to receive notifications about work item events via service hooks. |

#### Sample request

*   [HTTP](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1#tabpanel_1_HTTP)

```
POST https://dev.azure.com/fabrikam/{project}/_apis/wit/workitems/${type}?api-version=7.1

[
  {
    "op": "add",
    "path": "/fields/System.Title",
    "from": null,
    "value": "Sample task"
  }
]
```

#### Sample response

```
{
  "id": 131489,
  "rev": 1,
  "fields": {
    "System.AreaPath": "CustomProcessPrj",
    "System.TeamProject": "CustomProcessPrj",
    "System.IterationPath": "CustomProcessPrj",
    "System.WorkItemType": "Task",
    "System.State": "New",
    "System.Reason": "New",
    "System.CreatedDate": "2017-10-06T01:04:51.57Z",
    "System.CreatedBy": {
      "displayName": "Jamal Hartnett",
      "url": "https://vssps.dev.azure.com/fabrikam/_apis/Identities/d291b0c4-a05c-4ea6-8df1-4b41d5f39eff",
      "_links": {
        "avatar": {
          "href": "https://dev.azure.com/mseng/_apis/GraphProfile/MemberAvatars/aad.YTkzODFkODYtNTYxYS03ZDdiLWJjM2QtZDUzMjllMjM5OTAz"
        }
      },
      "id": "d291b0c4-a05c-4ea6-8df1-4b41d5f39eff",
      "uniqueName": "fabrikamfiber4@hotmail.com",
      "imageUrl": "https://dev.azure.com/fabrikam/_api/_common/identityImage?id=d291b0c4-a05c-4ea6-8df1-4b41d5f39eff",
      "descriptor": "aad.YTkzODFkODYtNTYxYS03ZDdiLWJjM2QtZDUzMjllMjM5OTAz"
    },
    "System.ChangedDate": "2017-10-06T01:04:51.57Z",
    "System.ChangedBy": {
      "displayName": "Jamal Hartnett",
      "url": "https://vssps.dev.azure.com/fabrikam/_apis/Identities/d291b0c4-a05c-4ea6-8df1-4b41d5f39eff",
      "_links": {
        "avatar": {
          "href": "https://dev.azure.com/mseng/_apis/GraphProfile/MemberAvatars/aad.YTkzODFkODYtNTYxYS03ZDdiLWJjM2QtZDUzMjllMjM5OTAz"
        }
      },
      "id": "d291b0c4-a05c-4ea6-8df1-4b41d5f39eff",
      "uniqueName": "fabrikamfiber4@hotmail.com",
      "imageUrl": "https://dev.azure.com/fabrikam/_api/_common/identityImage?id=d291b0c4-a05c-4ea6-8df1-4b41d5f39eff",
      "descriptor": "aad.YTkzODFkODYtNTYxYS03ZDdiLWJjM2QtZDUzMjllMjM5OTAz"
    },
    "System.Title": "Sample task",
    "Microsoft.VSTS.Common.StateChangeDate": "2017-10-06T01:04:51.57Z",
    "Microsoft.VSTS.Common.Priority": 2
  },
  "_links": {
    "self": {
      "href": "https://dev.azure.com/fabrikam/_apis/wit/workItems/131489"
    },
    "workItemUpdates": {
      "href": "https://dev.azure.com/fabrikam/_apis/wit/workItems/131489/updates"
    },
    "workItemRevisions": {
      "href": "https://dev.azure.com/fabrikam/_apis/wit/workItems/131489/revisions"
    },
    "workItemHistory": {
      "href": "https://dev.azure.com/fabrikam/_apis/wit/workItems/131489/history"
    },
    "html": {
      "href": "https://dev.azure.com/fabrikam/web/wi.aspx?pcguid=20cda608-32f0-4e6e-9b7c-8def7b38d15a&id=131489"
    },
    "workItemType": {
      "href": "https://dev.azure.com/fabrikam/aaee31d9-14cf-48b9-a92b-3f1446c13f80/_apis/wit/workItemTypes/Task"
    },
    "fields": {
      "href": "https://dev.azure.com/fabrikam/_apis/wit/fields"
    }
  },
  "url": "https://dev.azure.com/fabrikam/_apis/wit/workItems/131489"
}
```

| Name | Description |
| --- | --- |
| [Json Patch Document](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1#jsonpatchdocument) | The JSON model for JSON Patch Operations |
| [Operation](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1#operation) | The patch operation |
| [Reference Links](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1#referencelinks) | The class to represent a collection of REST reference links. |
| [Work Item](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1#workitem) | Describes a work item. |
| [Work Item Comment Version Ref](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1#workitemcommentversionref) | Represents the reference to a specific version of a comment on a Work Item. |
| [Work Item Expand](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1#workitemexpand) | The expand parameters for work item attributes. Possible options are { None, Relations, Fields, Links, All } |
| [Work Item Relation](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1#workitemrelation) |  |

Object

The JSON model for JSON Patch Operations

| Name | Type | Description |
| --- | --- | --- |
| from | string | The path to copy from for the Move/Copy operation. |
| op | [Operation](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1#operation) | The patch operation |
| path | string | The path for the operation. In the case of an array, a zero based index can be used to specify the position in the array (e.g. /biscuits/0/name). The "-" character can be used instead of an index to insert at the end of the array (e.g. /biscuits/-). |
| value | object | The value for the operation. This is either a primitive or a JToken. |

Enumeration

The patch operation

| Value | Description |
| --- | --- |
| add |  |
| remove |  |
| replace |  |
| move |  |
| copy |  |
| test |  |

Object

The class to represent a collection of REST reference links.

| Name | Type | Description |
| --- | --- | --- |
| links | object | The readonly view of the links. Because Reference links are readonly, we only want to expose them as read only. |

Object

Describes a work item.

| Name | Type | Description |
| --- | --- | --- |
| _links | [Reference Links](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1#referencelinks) | Link references to related REST resources. |
| commentVersionRef | [Work Item Comment Version Ref](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1#workitemcommentversionref) | Reference to a specific version of the comment added/edited/deleted in this revision. |
| fields | object | Map of field and values for the work item. |
| id | integer (int32) | The work item ID. |
| relations | [Work Item Relation](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/work-items/create?view=azure-devops-rest-7.1#workitemrelation)[] | Relations of the work item. |
| rev | integer (int32) | Revision number of the work item. |
| url | string |  |

Object

Represents the reference to a specific version of a comment on a Work Item.

| Name | Type | Description |
| --- | --- | --- |
| commentId | integer (int32) | The id assigned to the comment. |
| createdInRevision | integer (int32) | [Internal] The work item revision where this comment was originally added. |
| isDeleted | boolean | [Internal] Specifies whether comment was deleted. |
| text | string | [Internal] The text of the comment. |
| url | string |  |
| version | integer (int32) | The version number. |

Enumeration

The expand parameters for work item attributes. Possible options are { None, Relations, Fields, Links, All }

| Value | Description |
| --- | --- |
| none | Default behavior. |
| relations | Relations work item expand. |
| fields | Fields work item expand. |
| links | Links work item expand. |
| all | Expands all. |

Object

| Name | Type | Description |
| --- | --- | --- |
| attributes | object | Collection of link attributes. |
| rel | string | Relation type. |
| url | string | Link url. |




# SOURCE: https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1
---
Title: Wiql - REST API (Azure DevOps Work Item Tracking)

URL Source: https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1

Markdown Content:
Wiql - REST API (Azure DevOps Work Item Tracking) | Microsoft Learn
===============

[Skip to main content](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1#main)[Skip to in-page navigation](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1#side-doc-outline)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1#)

Microsoft Build 2026
--------------------

June 2-3, 2026

Go deep on real code and real systems in San Francisco and online

[Learn more](https://aka.ms/MSBuild_FY26_BN_MSLearn_Hero)

Dismiss alert

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1#)

![Image 1](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1)

![Image 2](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

*   Topics

    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [Compliance](https://learn.microsoft.com/en-us/compliance/)
Compliance resources you need to get started with your business 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Free to join. Request to attend.

[Microsoft AI Tour](https://aitour.microsoft.com/?wt.mc_id=itour26_learnmarketingspot_wwl)
Take your business to the AI frontier.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1#)

![Image 3](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1)

![Image 4](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1#)

[Azure DevOps](https://learn.microsoft.com/en-us/azure/devops)
*   Services
    *   [Azure Boards](https://learn.microsoft.com/en-us/azure/devops/boards/)
    *   [Azure Repos](https://learn.microsoft.com/en-us/azure/devops/repos/)
    *   [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines)
    *   [Azure Test plans](https://learn.microsoft.com/en-us/azure/devops/test/)
    *   [Azure Artifacts](https://learn.microsoft.com/en-us/azure/devops/artifacts/)
    *   [Azure DevOps Server](https://learn.microsoft.com/en-us/azure/devops/server/server/)
    *   [All services](https://learn.microsoft.com/en-us/azure/devops/)

*   Build and Deploy Apps
    *   [.NET Core](https://learn.microsoft.com/en-us/azure/devops/pipelines/ecosystems/dotnet-core)
    *   [JavaScript and Node.js](https://learn.microsoft.com/en-us/azure/devops/pipelines/ecosystems/javascript)
    *   [Azure Web Apps](https://learn.microsoft.com/en-us/azure/devops/pipelines/targets/webapp)
    *   [Kubernetes](https://learn.microsoft.com/en-us/azure/devops/pipelines/ecosystems/kubernetes/deploy)
    *   [Python](https://learn.microsoft.com/en-us/azure/devops/pipelines/ecosystems/python)
    *   [Azure SQL Database](https://learn.microsoft.com/en-us/azure/devops/pipelines/targets/azure-sqldb)
    *   [All app types](https://learn.microsoft.com/en-us/azure/devops/#build-and-deploy-your-apps)

*   Get Started
    *   [Get started with Azure DevOps](https://learn.microsoft.com/en-us/azure/devops/get-started/)
    *   [Web portal navigation](https://learn.microsoft.com/en-us/azure/devops/project/navigation/)
    *   [Dashboards, charts, reports, & widgets](https://learn.microsoft.com/en-us/azure/devops/report/dashboards/overview)
    *   [Create a wiki for your project](https://learn.microsoft.com/en-us/azure/devops/project/wiki/wiki-create-repo)
    *   [Azure Boards & GitHub](https://learn.microsoft.com/en-us/azure/devops/boards/github/connect-to-github)
    *   [Azure Pipelines & GitHub](https://learn.microsoft.com/en-us/azure/devops//pipelines/create-first-pipeline)

*   Tools and settings
    *   [Configure and customize](https://learn.microsoft.com/en-us/azure/devops/organizations/)
    *   [Security, access, and billing](https://learn.microsoft.com/en-us/azure/devops/organizations/security/about-security-identity)
    *   [Marketplace and extensibility](https://learn.microsoft.com/en-us/azure/devops/marketplace/overview)

*   Resources
    *   [Release Notes](https://learn.microsoft.com/en-us/azure/devops/release-notes)
    *   [Pricing](https://azure.microsoft.com/pricing/details/devops/azure-devops-services/)
    *   [Blog](https://blogs.msdn.microsoft.com/devops/)
    *   [Case Studies](https://azure.microsoft.com/case-studies/?term=devops)
    *   [Resource Center](https://learn.microsoft.com/en-us/azure/devops/learn)
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
    *   [Support](https://azure.microsoft.com/support/devops/)

*   More
    *   Services
        *   [Azure Boards](https://learn.microsoft.com/en-us/azure/devops/boards/)
        *   [Azure Repos](https://learn.microsoft.com/en-us/azure/devops/repos/)
        *   [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines)
        *   [Azure Test plans](https://learn.microsoft.com/en-us/azure/devops/test/)
        *   [Azure Artifacts](https://learn.microsoft.com/en-us/azure/devops/artifacts/)
        *   [Azure DevOps Server](https://learn.microsoft.com/en-us/azure/devops/server/server/)
        *   [All services](https://learn.microsoft.com/en-us/azure/devops/)

    *   Build and Deploy Apps
        *   [.NET Core](https://learn.microsoft.com/en-us/azure/devops/pipelines/ecosystems/dotnet-core)
        *   [JavaScript and Node.js](https://learn.microsoft.com/en-us/azure/devops/pipelines/ecosystems/javascript)
        *   [Azure Web Apps](https://learn.microsoft.com/en-us/azure/devops/pipelines/targets/webapp)
        *   [Kubernetes](https://learn.microsoft.com/en-us/azure/devops/pipelines/ecosystems/kubernetes/deploy)
        *   [Python](https://learn.microsoft.com/en-us/azure/devops/pipelines/ecosystems/python)
        *   [Azure SQL Database](https://learn.microsoft.com/en-us/azure/devops/pipelines/targets/azure-sqldb)
        *   [All app types](https://learn.microsoft.com/en-us/azure/devops/#build-and-deploy-your-apps)

    *   Get Started
        *   [Get started with Azure DevOps](https://learn.microsoft.com/en-us/azure/devops/get-started/)
        *   [Web portal navigation](https://learn.microsoft.com/en-us/azure/devops/project/navigation/)
        *   [Dashboards, charts, reports, & widgets](https://learn.microsoft.com/en-us/azure/devops/report/dashboards/overview)
        *   [Create a wiki for your project](https://learn.microsoft.com/en-us/azure/devops/project/wiki/wiki-create-repo)
        *   [Azure Boards & GitHub](https://learn.microsoft.com/en-us/azure/devops/boards/github/connect-to-github)
        *   [Azure Pipelines & GitHub](https://learn.microsoft.com/en-us/azure/devops//pipelines/create-first-pipeline)

    *   Tools and settings
        *   [Configure and customize](https://learn.microsoft.com/en-us/azure/devops/organizations/)
        *   [Security, access, and billing](https://learn.microsoft.com/en-us/azure/devops/organizations/security/about-security-identity)
        *   [Marketplace and extensibility](https://learn.microsoft.com/en-us/azure/devops/marketplace/overview)

    *   Resources
        *   [Release Notes](https://learn.microsoft.com/en-us/azure/devops/release-notes)
        *   [Pricing](https://azure.microsoft.com/pricing/details/devops/azure-devops-services/)
        *   [Blog](https://blogs.msdn.microsoft.com/devops/)
        *   [Case Studies](https://azure.microsoft.com/case-studies/?term=devops)
        *   [Resource Center](https://learn.microsoft.com/en-us/azure/devops/learn)
        *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
        *   [Support](https://azure.microsoft.com/support/devops/)

[Free Account](https://azure.microsoft.com/pricing/details/devops/azure-devops-services/)[Open Azure DevOps](https://go.microsoft.com/fwlink/?LinkId=2014676&githubsi=true&clcid=0x409&WebUserId=3BDE6FBA852669671E3561AF84FA68A9)

Version Azure DevOps Services REST API 7.1
*   [7.2 (preview)](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.2)
*   [7.1](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1)
*   [7.0](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.0)
*   [6.0](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-6.0)
*   [5.1](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-5.1)
*   [5.0](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-5.0)
*   [4.1](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-4.1)
*   [Azure DevOps Server 2022.1](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-server-rest-7.1)
*   [Azure DevOps Server 2022](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-server-rest-7.0)
*   [Azure DevOps Server 2020](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-server-rest-6.0)
*   [Azure DevOps Server 2019](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-server-rest-5.0)
*   [TFS 2018 U2](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=vsts-rest-tfs-4.1)

Search 

 Suggestions will filter as you type 

*   Accounts
*   Approvals And Checks
*   Artifacts
*   Artifacts Package Types
*   Audit
*   Build
*   Core
*   Dashboard
*   Distributed Task
*   Extension Management
*   Favorite
*   Git
*   Graph
*   Identities
*   Member Entitlement Management
*   Notification
*   Operations
*   Permissions Report
*   Pipelines
*   Policy
*   Profile
*   Release
*   Search
*   Security
*   Security Roles
*   Service Endpoint
*   Service Hooks
*   Status
*   Symbol
*   Test
*   Test Plan
*   Test Results
*   Tfvc
*   Token Admin
*   Tokens
*   Wiki
*   Work
*   Work Item Tracking
    *   [Overview](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/?view=azure-devops-rest-7.1)
    *   Account My Work Recent Activity
    *   Artifact Link Types
    *   Artifact Uri Query
    *   Attachments
    *   Classification Nodes
    *   Comment Reactions Engaged Users
    *   Comments
    *   Comments Reactions
    *   Comments Versions
    *   Fields
    *   Project Process Migration
    *   Queries
    *   Recyclebin
    *   Reporting Work Item Links
    *   Reporting Work Item Revisions
    *   Revisions
    *   Send Mail
    *   Tags
    *   Temp Queries
    *   Templates
    *   Updates
    *   Wiql
        *   [Overview](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1)
        *   [Get](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql/get?view=azure-devops-rest-7.1)
        *   [Query By Id](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql/query-by-id?view=azure-devops-rest-7.1)
        *   [Query By Wiql](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql/query-by-wiql?view=azure-devops-rest-7.1)

    *   Work Item Icons
    *   Work Item Relation Types
    *   Work Item Revisions Discussions
    *   Work Item Transitions
    *   Work Item Type Categories
    *   Work Item Type States
    *   Work Item Types
    *   Work Item Types Field
    *   Work Items

*   Work Item Tracking Process
*   Work Item Tracking Process Template

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/?view=azure-devops-rest-7.1)
2.   [Azure](https://learn.microsoft.com/en-us/azure/?view=azure-devops-rest-7.1)
3.   [Azure DevOps](https://learn.microsoft.com/en-us/azure/devops/?view=azure-devops-rest-7.1)
4.   [Work Item Tracking](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/?view=azure-devops-rest-7.1)

1.   [Learn](https://learn.microsoft.com/en-us/?view=azure-devops-rest-7.1)
2.   [Azure](https://learn.microsoft.com/en-us/azure/?view=azure-devops-rest-7.1)
3.   [Azure DevOps](https://learn.microsoft.com/en-us/azure/devops/?view=azure-devops-rest-7.1)
4.   [Work Item Tracking](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/?view=azure-devops-rest-7.1)

Ask Learn Ask Learn Focus mode

Table of contents[Read in English](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1)Add to Collections Add to plan[Edit](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1)

* * *

#### Share via

[Facebook](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Frest%2Fapi%2Fazure%2Fdevops%2Fwit%2Fwiql%3Fview%3Dazure-devops-rest-7.1%26WT.mc_id%3Dfacebook)[x.com](https://twitter.com/intent/tweet?original_referer=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Frest%2Fapi%2Fazure%2Fdevops%2Fwit%2Fwiql%3Fview%3Dazure-devops-rest-7.1%26WT.mc_id%3Dtwitter&tw_p=tweetbutton&url=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Frest%2Fapi%2Fazure%2Fdevops%2Fwit%2Fwiql%3Fview%3Dazure-devops-rest-7.1%26WT.mc_id%3Dtwitter)[LinkedIn](https://www.linkedin.com/feed/?shareActive=true&text=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Frest%2Fapi%2Fazure%2Fdevops%2Fwit%2Fwiql%3Fview%3Dazure-devops-rest-7.1%26WT.mc_id%3Dlinkedin)[Email](mailto:?subject=%5BShared%20Article%5D%20Wiql%20-%20REST%20API%20(Azure%20DevOps%20Work%20Item%20Tracking)%20%7C%20Microsoft%20Learn&body=%0A%0D%0Ahttps%3A%2F%2Flearn.microsoft.com%2Fen-us%2Frest%2Fapi%2Fazure%2Fdevops%2Fwit%2Fwiql%3Fview%3Dazure-devops-rest-7.1%26WT.mc_id%3Demail)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1#) or [changing directories](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1).

Wiql
====

Service: Work Item Tracking API Version: 7.1 

The WIQL API is used to run a query given the WIQL text or a saved query ID.

Learn more about Work Item Query Language (WIQL) syntax [here](https://learn.microsoft.com/en-us/vsts/collaborate/wiql-syntax?toc=%2Fvsts%2Fwork%2Ftrack%2Ftoc.json&bc=%2Fvsts%2Fwork%2Ftrack%2Fbreadcrumb%2Ftoc.json&view=azure-devops-rest-7.1).

[](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1#operations)
Operations
----------

Expand table

[Get](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql/get?view=azure-devops-rest-7.1)Gets the results of the query given the query ID.
[Query By Id](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql/query-by-id?view=azure-devops-rest-7.1)Gets the results of the query given the query ID.
[Query By Wiql](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql/query-by-wiql?view=azure-devops-rest-7.1)Gets the results of the query given its WIQL.

### In this article

Ask Learn
---------

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/wiql?view=azure-devops-rest-7.1#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Frest%2Fapi%2Fazure%2Fdevops%2Fwit%2Fwiql%3Fview%3Dazure-devops-rest-7.1)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026



