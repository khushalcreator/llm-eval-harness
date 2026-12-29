from typing import Literal
from pydantic import BaseModel, Field


CategoryType = Literal["billing", "technical", "account", "feature_request"]
UrgencyType = Literal["low", "medium", "high"]


class TicketClassification(BaseModel):
    category: CategoryType = Field(
        description="Support ticket category: billing, technical, account, or feature_request."
    )
    urgency: UrgencyType = Field(
        description="Ticket urgency level: low, medium, or high."
    )
    summary: str = Field(
        min_length=5,
        description="A concise single-sentence summary of the customer email.",
    )


class TestCaseInput(BaseModel):
    id: str = Field(min_length=1)
    input_text: str = Field(min_length=5)
    expected: TicketClassification


class PromptStrategyConfig(BaseModel):
    label: str = Field(min_length=1)
    description: str = ""
    template: str = Field(min_length=1)
