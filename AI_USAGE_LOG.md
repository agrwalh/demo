# AI Usage Log

## Project

Department Expense Approval System

## AI Tool Used

GPT / Claude-style AI assistant was used as a development helper.

## How AI Was Used

- Converted the SRS requirements into backend entities, DTOs, services, controllers, repositories, and frontend screens.
- Helped design validation rules for expense claims, department budgets, review remarks, filtering, and monthly summaries.
- Helped review budget-control logic so approved expenses cannot exceed the configured department monthly budget.
- Helped prepare README documentation, database setup steps, run commands, and API endpoint details.
- Helped review the project against SRS acceptance criteria before GitHub submission.

## Human Work / Verification

- The project was manually reviewed against the SRS requirements.
- Backend tests were executed using `./mvnw test`.
- Frontend production build was executed using `npm run build` inside the `frontend` folder.
- Final project flow, validation rules, and budget approval logic were checked before submission.

## Important Notes

- Authentication/JWT was intentionally not implemented because the SRS marks it as out of scope.
- Login was replaced by a simple Employee / Finance Manager role selector.
- MySQL password is not hardcoded in the final configuration; it can be provided through environment variables.