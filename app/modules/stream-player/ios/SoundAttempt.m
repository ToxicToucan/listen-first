#import "SoundAttempt.h"

NSString *SoundAttempt(void (NS_NOESCAPE ^work)(void)) {
  @try {
    work();
    return nil;
  } @catch (NSException *problem) {
    return problem.reason ?: problem.name;
  }
}
