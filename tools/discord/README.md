# New Meta Code guild provisioning

This standalone tool provisions the newly created **Meta Code** Discord server using its installed bot application (`1587996832737263752`). It does not use a Discord user token or require the existing website/bot service to be running.

1. Ensure the bot is installed in the intended guild and its role is above the roles to be provisioned. The fixed bootstrap requires **Manage Roles, Manage Channels, View Channels, Send Messages, Read Message History**. No Administrator, Manage Messages, Kick Members, Ban Members, Moderate Members or voice-specific grants are required. Voice access inherits existing guild defaults. No newly created role has Administrator permission. Discord limits channel overwrite bits to what the bot possesses; read-only channels explicitly deny sending and any thread/mention capability currently available to human roles. If a separate human role has such a capability unavailable to the bot, provisioning stops before writing.
2. In the original repository `tayven772-pixel/meta-codelearn`, open **Settings → Environments** and create a temporary environment named exactly `meta-code-discord-provision`. Under **Deployment branches and tags**, select **Selected branches and tags**, add a branch rule with the exact name `main`, and do not add any tag rules or wildcard branches. Verify the rule before storing credentials. Add `META_CODE_DISCORD_BOT_TOKEN` under this environment’s **Environment secrets** only, using the bot token from Discord Developer Portal. Do not add it as a repository or organization secret. Never commit or paste the token into chat, logs or workflow inputs. The workflow can run only by explicit manual dispatch on default `main` of the original repository, by `tayven772-pixel`, including any rerun. It requests `contents: read` and exposes the bot token only to the provisioning step. The temporary environment restriction is independent of branch protection; it does not require enabling or changing branch protection. Review the dispatched commit before running.
3. Run **Provision new Meta Code Discord server** from Actions, select `dry-run`, and check the guild ID and planned counts. If there is more than one exact `Meta Code` guild, pass the exact verified guild ID; the tool refuses to choose between them. Confirm the returned guild ID independently before apply.
4. Dispatch again on `main` with `apply`, the verified guild ID and confirmation `PROVISION_META_CODE`. Review the result. A second dry run should report zero pending resources/messages. Partial failure is safe to re-check using dry run; do not blindly rerun after a conflict.
5. Once the server layout and zero-pending dry run are verified, delete the temporary environment secret and then remove the temporary environment if no longer needed. Rotate the bot token in the Discord Developer Portal if it was used only for provisioning or may have been exposed. If the same bot token is already used by an authorized runtime, coordinate the rotation with that runtime instead of breaking it. Do not leave an unused provisioning credential stored in GitHub.

The script creates missing roles, categories, read-only rules/announcements, public course help/project channels for all twelve languages, support channels, restricted staff channels, voice rooms, and a few welcome/rules/help messages. Existing matching resources are retained. Conflicting roles or access policies stop the run rather than changing them. No users are added, assigned roles, banned or contacted. No channels, roles or messages are deleted. No ticket system or moderation automation is enabled: private staff logs are channels only. Configure ongoing moderation, role assignment and private ticket workflows separately if desired.

## Separate moderation upgrade

The bootstrap profile is intentionally fixed: Founder gets Manage Roles and Manage Channels, Administrator gets Manage Channels, and Moderator, Support Team, Mentor get basic read/write only. No automatic escalation occurs if the owner later grants the bot more permissions. Once the owner has explicitly authorized a moderation upgrade, review each existing bootstrap role and grant only needed moderation permissions in Discord server settings (for example, Manage Messages and Moderate Members for Moderator, and Kick/Ban only where needed). This is a separate owner-authorized operation, not part of provisioning. After roles are manually upgraded, the bootstrap script intentionally fails closed on changed role permissions rather than resetting them; do not run bootstrap to reverse upgrades. A future upgrade tool must explicitly identify and verify the exact bootstrap roles and target guild before changing them.

Local offline tests (Node 20+):

```sh
node --test tools/discord/provision.test.mjs
```

With the bot token securely injected into the environment, optional local CLI instead of GitHub Actions:

```sh
node tools/discord/provision.mjs dry-run VERIFIED_GUILD_ID
META_CODE_DISCORD_CONFIRM=PROVISION_META_CODE node tools/discord/provision.mjs apply VERIFIED_GUILD_ID
```
