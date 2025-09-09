import assert from "assert";
import { TestHelpers, ERC20Token_Approval } from "generated";
const { MockDb, ERC20Token } = TestHelpers;

describe("ERC20Token contract Approval event tests", () => {
  // Create mock db
  const mockDb = MockDb.createMockDb();

  // Creating mock for ERC20Token contract Approval event
  const event = ERC20Token.Approval.createMockEvent({
    /* It mocks event fields with default values. You can overwrite them if you need */
  });

  it("ERC20Token_Approval is created correctly", async () => {
    // Processing the event
    const mockDbUpdated = await ERC20Token.Approval.processEvent({
      event,
      mockDb,
    });

    // Getting the actual entity from the mock database
    let actualERC20TokenApproval =
      mockDbUpdated.entities.ERC20Token_Approval.get(
        `${event.chainId}_${event.block.number}_${event.logIndex}`
      );

    // Creating the expected entity
    const expectedERC20TokenApproval: ERC20Token_Approval = {
      id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
      owner: event.params.owner,
      spender: event.params.spender,
      value: event.params.value,
      token_id: `${event.chainId}_${event.srcAddress.toLowerCase()}`,
    };
    // Asserting that the entity in the mock database is the same as the expected entity
    assert.deepEqual(
      actualERC20TokenApproval,
      expectedERC20TokenApproval,
      "Actual ERC20TokenApproval should be the same as the expectedERC20TokenApproval"
    );
  });
});
